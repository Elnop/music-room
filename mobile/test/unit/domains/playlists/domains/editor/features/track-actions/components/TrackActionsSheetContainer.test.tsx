import { Share } from 'react-native';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { TrackActionsSheetContainer } from '@/domains/playlists/domains/editor/features/track-actions/components/TrackActionsSheetContainer';
import { testPlayback } from '@test-support/testPlaybackConfig';
import { resetBackendUrl } from '@/shared/features/backend/lib/backendUrl';
import { showError, showSuccess } from '@test-support/mocks/shared/features/theme/lib/toast';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { logger } from '@/shared/features/logging/logger';
import { renderWithClient } from '@test-support/renderWithClient';
import { mockFetchRoutes } from '@test-support/mockFetchRoutes';
import { fail, ok } from '@test-support/fetchResponses';
import { signIn } from '@test-support/signIn';
import { playlistTrack } from '@test-support/playlistFixtures';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { noop } from '@test-support/noop';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('react-native-safe-area-context', () => ({
	useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/backend/deviceService', () => ({
	getAppVersion: () => '1.2.3',
}));

jest.mock('socket.io-client', () => ({ io: jest.fn() }));

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

const track = {
	trackUri: 'https://soundcloud.com/artist/song',
	title: 'Song',
	artist: 'Artist',
	durationMs: 180_000,
};

function playlist(id: string, name: string, overrides: Partial<Playlist> = {}): Playlist {
	return {
		id,
		name,
		ownerId: 'other',
		collaboratorIds: [],
		viewerIds: [],
		trackCount: 2,
		visibility: 'private',
		editMode: 'restricted',
		createdAt: '',
		updatedAt: '',
		...overrides,
	};
}

const playlists = [
	playlist('mine', 'Mine', { ownerId: 'me' }),
	playlist('collab', 'Collab', { collaboratorIds: ['me'] }),
	playlist('open', 'Open public', { editMode: 'open', visibility: 'public' }),
	playlist('readonly', 'Read only', { visibility: 'public' }),
];

const onClose = jest.fn();
const { playNext, addToQueue: addItem } = testPlayback;
let routes: ReturnType<typeof mockFetchRoutes>;
let clear: () => void = noop;

const added = ok({ track: playlistTrack('t', 'z'), tracksVersion: 3, rebalanced: false });

beforeEach(async () => {
	jest.clearAllMocks();
	jest.spyOn(logger, 'error').mockImplementation(() => undefined);
	await resetBackendUrl();
	signIn('me');
	routes = mockFetchRoutes({
		'GET /api/playlists': ok({ playlists }),
		'POST /api/playlists/collab/tracks': added,
	});
});

afterEach(() => {
	clear();
	jest.restoreAllMocks();
});

function renderSheet() {
	const view = renderWithClient(
		<TrackActionsSheetContainer track={track} onClose={onClose} playback={testPlayback} />,
	);
	clear = () => view.client.clear();
	return view;
}

describe('TrackActionsSheetContainer', () => {
	it('shows the track and the four actions', () => {
		renderSheet();
		for (const text of [
			'Song',
			'Artist',
			'Lire ensuite',
			"Ajouter à la file d'attente",
			'Ajouter à une playlist',
			'Partager',
		]) {
			expect(screen.getByText(text)).toBeTruthy();
		}
	});

	it('plays next through the queue store and closes', () => {
		renderSheet();
		fireEvent.press(screen.getByText('Lire ensuite'));
		expect(onClose).toHaveBeenCalledWith();
		expect(playNext).toHaveBeenCalledWith(track);
		expect(addItem).not.toHaveBeenCalled();
	});

	it('adds to the end of the queue through the queue store and closes', () => {
		renderSheet();
		fireEvent.press(screen.getByText("Ajouter à la file d'attente"));
		expect(onClose).toHaveBeenCalledWith();
		expect(addItem).toHaveBeenCalledWith(track);
	});

	it('lists only the playlists I can edit, and adds the track to the picked one', async () => {
		renderSheet();
		fireEvent.press(screen.getByText('Ajouter à une playlist'));

		expect(screen.getByTestId('track-actions-loading')).toBeTruthy();
		expect(await screen.findByText('Mine')).toBeTruthy();
		expect(routes.calls()).toStrictEqual(['GET /api/playlists']);
		expect(screen.getByText('Collab')).toBeTruthy();
		expect(screen.getByText('Open public')).toBeTruthy();
		expect(screen.queryByText('Read only')).toBeNull();

		fireEvent.press(screen.getByText('Collab'));
		expect(onClose).toHaveBeenCalledWith();
		await waitFor(() => expect(showSuccess).toHaveBeenCalledWith('Ajouté à « Collab »'));
		expect(routes.fetchMock.mock.calls.at(-1)?.[1]?.body).toBe(JSON.stringify(track));
	});

	it('toasts a duplicate add', async () => {
		routes.routes['POST /api/playlists/mine/tracks'] = fail(409, 'TRACK_DUPLICATE');
		renderSheet();
		fireEvent.press(screen.getByText('Ajouter à une playlist'));
		fireEvent.press(await screen.findByText('Mine'));
		await waitFor(() =>
			expect(showError).toHaveBeenCalledWith('Ce titre est déjà dans la playlist'),
		);
		expect(showSuccess).not.toHaveBeenCalled();
	});

	it('shows an empty message without an editable playlist', async () => {
		routes.routes['GET /api/playlists'] = ok({ playlists: [playlists[3]] });
		renderSheet();
		fireEvent.press(screen.getByText('Ajouter à une playlist'));
		expect(await screen.findByText('Aucune playlist modifiable')).toBeTruthy();
	});

	it('shares the SoundCloud permalink without a toast', async () => {
		const shareSpy = jest
			.spyOn(Share, 'share')
			.mockResolvedValue({ action: Share.sharedAction, activityType: null });
		renderSheet();
		fireEvent.press(screen.getByText('Partager'));
		expect(onClose).toHaveBeenCalledWith();
		expect(shareSpy).toHaveBeenCalledWith(
			expect.objectContaining({ message: track.trackUri, url: track.trackUri }),
		);
		await waitFor(() =>
			expect(shareSpy).toHaveBeenCalledWith({
				message: track.trackUri,
				url: track.trackUri,
				title: track.title,
			}),
		);
		expect(showSuccess).not.toHaveBeenCalled();
	});

	it('toasts an error when sharing fails', async () => {
		jest.spyOn(Share, 'share').mockRejectedValue(new Error('boom'));
		renderSheet();
		fireEvent.press(screen.getByText('Partager'));
		await waitFor(() => expect(showError).toHaveBeenCalledWith('Impossible de partager ce titre'));
	});

	it('does nothing more when sharing is cancelled', async () => {
		jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.dismissedAction });
		renderSheet();
		fireEvent.press(screen.getByText('Partager'));
		await waitFor(() =>
			expect(Share.share).toHaveBeenCalledWith({
				message: track.trackUri,
				url: track.trackUri,
				title: track.title,
			}),
		);
		expect(showSuccess).not.toHaveBeenCalled();
		expect(showError).not.toHaveBeenCalled();
	});
});

describe('TrackActionsSheetContainer new playlist', () => {
	const created = playlist('new', 'Song', {
		ownerId: 'me',
		trackCount: 0,
		visibility: 'public',
		editMode: 'open',
	});

	async function openForm() {
		const view = renderSheet();
		fireEvent.press(screen.getByText('Ajouter à une playlist'));
		fireEvent.press(screen.getByText('Nouvelle playlist'));
		await screen.findByLabelText('Nom de la playlist');
		return view;
	}

	beforeEach(() => {
		let exists = false;
		routes.routes['GET /api/playlists'] = () =>
			ok({ playlists: exists ? [{ ...created, trackCount: 1 }, ...playlists] : playlists });
		routes.routes['POST /api/playlists'] = () => {
			exists = true;
			return ok({ playlist: created });
		};
		routes.routes['POST /api/playlists/new/tracks'] = added;
	});

	it('is offered first, even without an editable playlist', async () => {
		routes.routes['GET /api/playlists'] = ok({ playlists: [playlists[3]] });
		renderSheet();
		fireEvent.press(screen.getByText('Ajouter à une playlist'));
		expect(screen.getByText('Nouvelle playlist')).toBeTruthy();
		expect(await screen.findByText('Aucune playlist modifiable')).toBeTruthy();
	});

	it('creates the playlist named after the track, adds the track and lists it', async () => {
		const { client } = await openForm();
		expect(screen.getByDisplayValue('Song')).toBeTruthy();
		fireEvent.press(screen.getByText('Créer et ajouter'));

		await waitFor(() => expect(showSuccess).toHaveBeenCalledWith('Ajouté à « Song »'));
		expect(onClose).toHaveBeenCalledWith();
		const sent = routes.fetchMock.mock.calls.map(([, init]) => init?.body);
		expect(routes.calls()).toContain('POST /api/playlists');
		expect(sent).toContain(JSON.stringify({ name: 'Song' }));
		expect(sent).toContain(JSON.stringify(track));
		await waitFor(() =>
			expect(client.getQueryData<Playlist[]>(queryKeys.playlists.list())).toContainEqual(
				expect.objectContaining({ id: 'new' }),
			),
		);
	});

	it('refuses an empty name without a request', async () => {
		await openForm();
		fireEvent.changeText(screen.getByDisplayValue('Song'), '   ');
		fireEvent.press(screen.getByText('Créer et ajouter'));
		expect(await screen.findByText('Le nom de la playlist est requis')).toBeTruthy();
		expect(routes.calls()).not.toContain('POST /api/playlists');
		expect(onClose).not.toHaveBeenCalled();
	});

	it('keeps the form open with the error when the creation fails', async () => {
		routes.routes['POST /api/playlists'] = fail(429, 'RATE_LIMIT_EXCEEDED');
		await openForm();
		fireEvent.press(screen.getByText('Créer et ajouter'));
		expect(await screen.findByText('Trop de tentatives, réessayez dans un instant.')).toBeTruthy();
		expect(onClose).not.toHaveBeenCalled();
		expect(screen.getByLabelText('Nom de la playlist')).toBeTruthy();
		expect(routes.calls()).not.toContain('POST /api/playlists/new/tracks');
	});

	it('says the playlist was created when the track cannot be added', async () => {
		routes.routes['POST /api/playlists/new/tracks'] = fail(500, 'INTERNAL_ERROR');
		await openForm();
		fireEvent.press(screen.getByText('Créer et ajouter'));
		await waitFor(() =>
			expect(showError).toHaveBeenCalledWith(
				"Playlist « Song » créée, mais le titre n'a pas pu y être ajouté",
			),
		);
		expect(showSuccess).not.toHaveBeenCalled();
	});
});
