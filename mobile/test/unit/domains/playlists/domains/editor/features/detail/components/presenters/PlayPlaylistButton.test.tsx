import { fireEvent, render, screen } from '@testing-library/react-native';
import { PlayPlaylistButton } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlayPlaylistButton';
import type { PlayPlaylist } from '@/domains/playlists/domains/editor/features/detail/types/playPlaylistTypes';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

const press = jest.fn();

function renderButton(overrides: Partial<PlayPlaylist> = {}) {
	render(
		<PlayPlaylistButton
			play={{
				loading: false,
				playing: false,
				press,
				pendingTrackId: null,
				playFrom: jest.fn(),
				...overrides,
			}}
		/>,
	);
}

describe('PlayPlaylistButton (#277)', () => {
	it('offers to play the playlist, and presses', () => {
		renderButton();
		fireEvent.press(screen.getByLabelText('Lire la playlist'));
		expect(press).toHaveBeenCalledTimes(1);
	});

	it('shows Pause while the playlist plays, and presses', () => {
		renderButton({ playing: true });
		fireEvent.press(screen.getByLabelText('Mettre la playlist en pause'));
		expect(press).toHaveBeenCalledTimes(1);
	});

	it('is busy while its track loads', () => {
		renderButton({ loading: true });
		expect(screen.getByLabelText('Lire la playlist').props['accessibilityState'].busy).toBe(true);
	});
});
