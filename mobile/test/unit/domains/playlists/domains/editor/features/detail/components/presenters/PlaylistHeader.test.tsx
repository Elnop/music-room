import { Share } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PlaylistHeader } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistHeader';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { FIXED_COLORS } from '@/shared/features/theme/configs/tokensThemeConfig';
import { provideTheme } from '@test-support/provideTheme';
import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

const ID = '3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c';

const playlist = {
	id: ID,
	name: 'Chill',
	ownerId: 'owner',
	collaboratorIds: [],
	viewerIds: [],
	visibility: 'public',
	editMode: 'restricted',
	createdAt: '',
	updatedAt: '',
	tracks: [],
	tracksVersion: 0,
	owner: { id: 'owner', username: 'alice', displayName: 'Alice' } as UserSummary,
} as unknown as PlaylistWithTracks;

describe('PlaylistHeader', () => {
	it('shares the https link of the playlist', async () => {
		const share = jest
			.spyOn(Share, 'share')
			.mockResolvedValue({ action: Share.sharedAction, activityType: undefined });
		render(
			<PlaylistHeader
				playlist={playlist}
				playButton={null}
				titleColor={FIXED_COLORS.inkLight}
				canEdit={false}
				onAddTrack={jest.fn()}
			/>,
		);

		fireEvent.press(screen.getByRole('button', { name: 'Partager' }));

		await waitFor(() =>
			expect(share).toHaveBeenCalledWith({
				message: `Chill\nhttps://elnop.github.io/music-room/playlist/${ID}`,
				title: 'Chill',
			}),
		);
	});

	it('shows the username initials when the owner has no display name (#307)', () => {
		render(
			<PlaylistHeader
				playButton={null}
				titleColor={FIXED_COLORS.inkLight}
				canEdit={false}
				onAddTrack={jest.fn()}
				playlist={{
					...playlist,
					owner: { id: 'owner', username: 'alice', displayName: null } as unknown as UserSummary,
				}}
			/>,
		);

		expect(screen.getByText('A')).toBeTruthy();
		expect(screen.getByLabelText('alice')).toBeTruthy();
		expect(screen.queryByText('?')).toBeNull();
	});

	it('offers « Ajouter un titre » to an editor only (#307)', () => {
		const onAddTrack = jest.fn();
		const { rerender } = render(
			<PlaylistHeader
				playlist={playlist}
				playButton={null}
				titleColor={FIXED_COLORS.inkLight}
				canEdit={false}
				onAddTrack={onAddTrack}
			/>,
		);
		expect(screen.queryByLabelText('Ajouter un titre')).toBeNull();

		rerender(
			<PlaylistHeader
				playlist={playlist}
				playButton={null}
				titleColor={FIXED_COLORS.inkLight}
				canEdit
				onAddTrack={onAddTrack}
			/>,
		);
		fireEvent.press(screen.getByLabelText('Ajouter un titre'));
		expect(onAddTrack).toHaveBeenCalledWith(undefined);
	});
});

describe('PlaylistHeader play button', () => {
	it('shows the play button only next to a non-empty playlist', () => {
		const { Text } = jest.requireActual('react-native');
		const button = <Text>PLAY</Text>;
		const { rerender } = render(
			<PlaylistHeader
				playlist={playlist}
				playButton={button}
				titleColor={FIXED_COLORS.inkLight}
				canEdit={false}
				onAddTrack={jest.fn()}
			/>,
		);
		expect(screen.queryByText('PLAY')).toBeNull();
		rerender(
			<PlaylistHeader
				playlist={{ ...playlist, tracks: [{ id: 't' }] } as unknown as PlaylistWithTracks}
				playButton={button}
				titleColor={FIXED_COLORS.inkLight}
				canEdit={false}
				onAddTrack={jest.fn()}
			/>,
		);
		expect(screen.getByText('PLAY')).toBeTruthy();
		expect(screen.getByLabelText('1 titre')).toBeTruthy();
	});
});
