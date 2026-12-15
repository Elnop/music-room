import React from 'react';
import type { ReactElement } from 'react';
import { Alert, Platform, View } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PlaylistDetailContainer } from '@/domains/playlists/domains/editor/features/detail/components/PlaylistDetailContainer';
import { ReorderableList } from '@test-support/mocks/shared/features/theme/components/ReorderableList';
import { lastList, renderReorderableStub, rowProps } from '@test-support/detailListHarness';
import { SwipeableTrackItem } from '@test-support/mocks/domains/playlists/domains/editor/features/detail/components/presenters/SwipeableTrackItem';
import {
	hexToRgba,
	useImageColors,
} from '@test-support/mocks/shared/features/image-colors/useImageColors';
import { testPlayback } from '@test-support/testPlaybackConfig';
import { socketStore } from '@/shared/features/backend/socketStore';
import {
	showError,
	showInfo,
	showSuccess,
} from '@test-support/mocks/shared/features/theme/lib/toast';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { renderWithClient } from '@test-support/renderWithClient';
import { mockFetchRoutes } from '@test-support/mockFetchRoutes';
import { fail, ok } from '@test-support/fetchResponses';
import { signIn } from '@test-support/signIn';
import { playlistTrack, playlistWithTracks } from '@test-support/playlistFixtures';
import { noop } from '@test-support/noop';
import { provideTheme } from '@test-support/provideTheme';
import { restoreAsyncStorageImplementations } from '@test-support/restoreAsyncStorageImplementations';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('socket.io-client', () => ({ io: jest.fn() }));
jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);
jest.mock('react-native-safe-area-context', () => ({
	useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@react-navigation/native', () => {
	const { useEffect } = jest.requireActual('react');
	return { useFocusEffect: (effect: () => void) => useEffect(effect, [effect]) };
});
jest.mock('@/shared/features/image-colors/useImageColors', () =>
	require('@test-support/mocks/shared/features/image-colors/useImageColors'),
);
jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

jest.mock('@/shared/features/theme/components/ReorderableList', () =>
	require('@test-support/mocks/shared/features/theme/components/ReorderableList'),
);
jest.mock(
	'@/domains/playlists/domains/editor/features/detail/components/presenters/SwipeableTrackItem',
	() =>
		require('@test-support/mocks/domains/playlists/domains/editor/features/detail/components/presenters/SwipeableTrackItem'),
);

type Props = NativeStackScreenProps<AppRoutes, 'PlaylistDetail'>;

const ID = 'p1';
const URI = 'https://soundcloud.com/artist/song';
const navigation = {
	navigate: jest.fn(),
	setOptions: jest.fn(),
	goBack: jest.fn(),
	popToTop: jest.fn(),
	canGoBack: jest.fn(),
};
const { addToQueue } = testPlayback;
let routes: ReturnType<typeof mockFetchRoutes>;
let clear: () => void = noop;

function answer(playlist: Partial<PlaylistWithTracks>) {
	return ok({ playlist: playlistWithTracks(playlist) });
}

function element() {
	return (
		<PlaylistDetailContainer
			route={{ key: 'k', name: 'PlaylistDetail', params: { id: ID } } as Props['route']}
			navigation={navigation as unknown as Props['navigation']}
			premium={{ isPremium: false, refetch: jest.fn() }}
			TrackActionsSheet={() => null}
			playback={{ ...testPlayback }}
		/>
	);
}

async function renderScreen(playlist: Partial<PlaylistWithTracks> | null = {}) {
	if (playlist) routes.routes[`GET /api/playlists/${ID}`] = answer(playlist);
	const view = renderWithClient(element());
	clear = () => {
		view.unmount();
		view.client.clear();
	};
	if (playlist) await screen.findByText(playlist.name ?? 'Mix');
	return view;
}

function renderHeaderRight() {
	const options = navigation.setOptions.mock.calls.at(-1)?.[0] as {
		headerRight: () => React.ReactElement;
	};
	return render(options.headerRight());
}

function openOwnerSheet() {
	const options = navigation.setOptions.mock.calls.at(-1)?.[0] as {
		headerRight: () => React.ReactElement<{ onPress: () => void }>;
	};
	act(() => options.headerRight().props.onPress());
}

beforeEach(async () => {
	jest.clearAllMocks();
	restoreAsyncStorageImplementations();
	navigation.canGoBack.mockReturnValue(true);
	jest.spyOn(console, 'error').mockImplementation(() => undefined);
	signIn('me');
	jest.mocked(useImageColors).mockReturnValue({ dominantColor: null, isLoading: false });
	jest.mocked(hexToRgba).mockReturnValue('');
	jest.mocked(ReorderableList).mockImplementation((props) => renderReorderableStub(props));
	jest
		.mocked(SwipeableTrackItem)
		.mockImplementation(({ track }) => <View accessibilityLabel={track.title} />);
	testPlayback.playingUri = null;
	testPlayback.state = null;
	socketStore.setState({ socket: null, isConnected: false });
	routes = mockFetchRoutes({
		'GET /api/subscription': () => ok({ plan: 'free', premiumFeatures: ['playlist_cover'] }),
	});
});

afterEach(() => {
	clear();
	jest.restoreAllMocks();
});

describe('PlaylistDetailContainer header button', () => {
	it('keeps headerRight set, without the options button, while the playlist loads', () => {
		routes.routes[`GET /api/playlists/${ID}`] = () => new Promise(() => undefined);
		const view = renderWithClient(element());
		clear = () => {
			view.unmount();
			view.client.clear();
		};
		expect(view.getByTestId('skeleton-list')).toBeTruthy();
		expect(renderHeaderRight().queryByLabelText('Options de la playlist')).toBeNull();
	});

	it("opens the actions sheet from the owner's ⋯", async () => {
		await renderScreen();
		expect(screen.queryByLabelText('Visibilité et droits')).toBeNull();
		openOwnerSheet();
		expect(screen.getByLabelText('Modifier')).toBeTruthy();
		expect(screen.getByLabelText('Supprimer')).toBeTruthy();
	});

	it('locks « Changer la cover » on the free plan and offers removal only with a cover (#485)', async () => {
		await renderScreen();
		openOwnerSheet();
		expect(await screen.findByText('Réservé au Premium')).toBeTruthy();
		expect(screen.queryByLabelText('Retirer la cover')).toBeNull();
	});

	it('offers « Retirer la cover » when the playlist has one (#485)', async () => {
		await renderScreen({ coverUrl: 'https://x/storage/v1/object/public/playlist-covers/p1/c.jpg' });
		openOwnerSheet();
		expect(screen.getByLabelText('Retirer la cover')).toBeTruthy();
	});

	it("keeps headerRight set, without the button, on someone else's playlist", async () => {
		await renderScreen({ ownerId: 'someone-else' });
		expect(navigation.setOptions.mock.calls.every(([options]) => options.headerRight)).toBe(true);
		expect(renderHeaderRight().queryByLabelText('Options de la playlist')).toBeNull();
	});
});

describe('PlaylistDetailContainer load failure', () => {
	it('says the playlist is not found or not accessible on a 404', async () => {
		routes.routes[`GET /api/playlists/${ID}`] = fail(404, 'PLAYLIST_NOT_FOUND');
		await renderScreen(null);
		expect(await screen.findByText('Playlist introuvable ou inaccessible')).toBeTruthy();
		expect(screen.queryByText('Réessayer')).toBeNull();
	});

	it('offers a retry on a server error at once, which refetches', async () => {
		routes.routes[`GET /api/playlists/${ID}`] = fail(500, 'INTERNAL');
		await renderScreen(null);
		expect(await screen.findByText('Impossible de charger la playlist')).toBeTruthy();
		expect(routes.calls()).toStrictEqual([`GET /api/playlists/${ID}`]);

		routes.routes[`GET /api/playlists/${ID}`] = answer({ name: 'Back' });
		fireEvent.press(screen.getByText('Réessayer'));
		expect(await screen.findByText('Back')).toBeTruthy();
	});
});

describe('PlaylistDetailContainer tracks (#307)', () => {
	const tracks = [
		playlistTrack('Song', 'a', URI),
		playlistTrack('Other', 'b'),
		playlistTrack('Again', 'c', URI),
	];

	it('highlights every row of the track playing from this playlist', async () => {
		testPlayback.playingUri = URI;
		testPlayback.state = 'playing';
		await renderScreen({ tracks });
		expect(rowProps('Song').state?.isCurrent).toBe(true);
		expect(rowProps('Again').state?.isCurrent).toBe(true);
		expect(rowProps('Other').state?.isCurrent).toBeFalsy();
	});

	it('highlights nothing when nothing plays from this playlist', async () => {
		await renderScreen({ tracks });
		for (const title of ['Song', 'Other', 'Again']) {
			expect(rowProps(title).state?.isCurrent).toBeFalsy();
		}
	});

	it('shows the empty state', async () => {
		await renderScreen();
		expect(screen.getByText("Aucun titre dans cette playlist pour l'instant")).toBeTruthy();
	});

	it('offers « Ajouter un titre » to an editor, which opens the search', async () => {
		await renderScreen();
		fireEvent.press(screen.getByLabelText('Ajouter un titre'));
		expect(navigation.navigate).toHaveBeenCalledWith('SearchTracks', { playlistId: ID });
	});

	it('offers neither the add row nor the drag to a viewer', async () => {
		await renderScreen({ ownerId: 'someone-else', tracks });
		expect(screen.queryByLabelText('Ajouter un titre')).toBeNull();
		expect(lastList().dragEnabled).toBe(false);
		await act(async () => rowProps('Song').handlers.onDelete('Song'));
		expect(showError).toHaveBeenCalledWith('Vous ne pouvez pas éditer cette playlist');
	});

	it('plays the playlist from the tapped track, with feedback on the row while it starts', async () => {
		let settle: (outcome: string) => void = noop;
		testPlayback.playPlaylist.mockReturnValueOnce(new Promise((resolve) => (settle = resolve)));
		await renderScreen({ tracks });

		act(() => rowProps('Other').handlers.onPress?.());
		expect(rowProps('Other').state?.isPending).toBe(true);
		act(() => rowProps('Other').handlers.onPress?.());

		expect(testPlayback.playPlaylist).toHaveBeenCalledTimes(1);
		expect(testPlayback.playPlaylist).toHaveBeenCalledWith(ID, 'Other');
		await act(async () => settle('played'));
		expect(screen.getByLabelText('Other')).toBeTruthy();
	});

	it('does not restart the track already playing when it is tapped', async () => {
		testPlayback.playingUri = URI;
		testPlayback.state = 'playing';
		await renderScreen({ tracks });
		act(() => rowProps('Song').handlers.onPress?.());
		expect(testPlayback.playPlaylist).not.toHaveBeenCalled();
	});

	it('adds a row to the queue through the playback contract', async () => {
		await renderScreen({ tracks });
		act(() => rowProps('Other').handlers.onAddToQueue?.());
		expect(addToQueue).toHaveBeenCalledWith(expect.objectContaining({ trackUri: 'Other' }));
	});

	it('removes a track at once, then confirms', async () => {
		routes.routes[`DELETE /api/playlists/${ID}/tracks/Other`] = ok({ tracksVersion: 2 });
		await renderScreen({ tracks });
		await act(async () => rowProps('Other').handlers.onDelete('Other'));
		await waitFor(() => expect(showSuccess).toHaveBeenCalledWith('Titre supprimé'));
		expect(screen.queryByLabelText('Other')).toBeNull();
	});

	it('moves a track with the displayed version', async () => {
		routes.routes[`POST /api/playlists/${ID}/tracks/Again/move`] = ok({
			trackId: 'Again',
			rank: '0',
			tracksVersion: 2,
			rebalanced: false,
		});
		await renderScreen({ tracks });
		await act(() => lastList().onReorder(2, 0));
		expect(routes.fetchMock.mock.calls.at(-1)?.[1]?.body).toBe(
			JSON.stringify({ afterRank: null, expectedVersion: 1 }),
		);
		expect(lastList().data.map((t) => t.id)).toStrictEqual(['Again', 'Song', 'Other']);
	});

	it('reloads and tells the user when someone else moved the track', async () => {
		routes.routes[`POST /api/playlists/${ID}/tracks/Again/move`] = fail(
			409,
			'TRACK_MOVED_CONCURRENTLY',
		);
		await renderScreen({ tracks });
		await act(() => expect(lastList().onReorder(2, 0)).rejects.toMatchObject({ status: 409 }));
		expect(showError).toHaveBeenCalledWith("Ce titre a été modifié par quelqu'un d'autre");
		expect(routes.calls().filter((c) => c === `GET /api/playlists/${ID}`)).toHaveLength(2);
	});

	it('toasts a failed pull to refresh and keeps the tracks', async () => {
		await renderScreen({ tracks });
		routes.routes[`GET /api/playlists/${ID}`] = fail(500, 'INTERNAL');
		const refresh = (lastList().refreshControl as ReactElement<{ onRefresh: () => void }>).props
			.onRefresh;
		await act(async () => refresh());
		expect(showError).toHaveBeenCalledWith('Impossible de charger la playlist');
		expect(screen.getByLabelText('Song')).toBeTruthy();
	});
});

describe('PlaylistDetailContainer owner actions (#342)', () => {
	const defaultOS = Platform.OS;
	beforeEach(() => {
		jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
		Platform.OS = 'android';
	});
	afterEach(() => {
		Platform.OS = defaultOS;
	});

	function pressAction(label: string) {
		openOwnerSheet();
		fireEvent.press(screen.getByLabelText(label));
	}

	function alertButton(text: string) {
		const buttons = (jest.mocked(Alert.alert).mock.calls.at(-1)?.[2] ?? []) as {
			text: string;
			onPress?: () => void;
		}[];
		return buttons.find((b) => b.text === text);
	}

	it('opens the edit form and « Visibilité et droits »', async () => {
		await renderScreen();
		pressAction('Modifier');
		expect(navigation.navigate).toHaveBeenCalledWith('CreatePlaylist', { playlistId: ID });
		pressAction('Visibilité et droits');
		expect(navigation.navigate).toHaveBeenCalledWith('PlaylistSharing', { playlistId: ID });
	});

	it('does nothing when the deletion is cancelled', async () => {
		await renderScreen();
		pressAction('Supprimer');
		alertButton('Annuler')?.onPress?.();
		expect(routes.calls()).not.toContain(`DELETE /api/playlists/${ID}`);
	});

	it('deletes after confirmation and goes back to the list', async () => {
		routes.routes[`DELETE /api/playlists/${ID}`] = ok({});
		await renderScreen();
		pressAction('Supprimer');
		await act(async () => alertButton('Supprimer')?.onPress?.());
		await waitFor(() => expect(navigation.popToTop).toHaveBeenCalledTimes(1));
		expect(showSuccess).toHaveBeenCalledWith('Playlist supprimée');
	});

	it('stays on the playlist with a toast when the deletion fails', async () => {
		routes.routes[`DELETE /api/playlists/${ID}`] = fail(500, 'INTERNAL');
		await renderScreen();
		pressAction('Supprimer');
		await act(async () => alertButton('Supprimer')?.onPress?.());
		await waitFor(() => expect(showError).toHaveBeenCalledWith(expect.any(String)));
		expect(navigation.popToTop).not.toHaveBeenCalled();
	});
});

describe('PlaylistDetailContainer deleted while viewing (#342)', () => {
	function connectSocket() {
		const handlers: Record<string, (data: unknown) => void> = {};
		const socket = {
			connected: true,
			emit: jest.fn(),
			on: jest.fn((event: string, handler: (data: unknown) => void) => (handlers[event] = handler)),
			off: jest.fn(),
		};
		socketStore.setState({ socket: socket as never, isConnected: true });
		return { socket, handlers };
	}

	it('joins the room, then tells the user and goes back', async () => {
		const { socket, handlers } = connectSocket();
		await renderScreen();
		expect(socket.emit).toHaveBeenCalledWith('playlist:join', ID);
		act(() => handlers['playlist:deleted']({ playlistId: ID }));
		expect(showInfo).toHaveBeenCalledWith('Cette playlist a été supprimée');
		expect(navigation.goBack).toHaveBeenCalledTimes(1);
	});

	it('goes to the playlists list when the screen is the root of its stack', async () => {
		const { handlers } = connectSocket();
		navigation.canGoBack.mockReturnValue(false);
		await renderScreen();
		act(() => handlers['playlist:deleted']({ playlistId: ID }));
		expect(navigation.goBack).not.toHaveBeenCalled();
		expect(navigation.navigate).toHaveBeenCalledWith('Playlists');
		navigation.canGoBack.mockReturnValue(true);
	});

	it('applies a track added by someone else', async () => {
		const { handlers } = connectSocket();
		await renderScreen();
		act(() =>
			handlers['playlist:updated']({
				playlistId: ID,
				tracksVersion: 2,
				rebalanced: false,
				event: 'track_added',
				track: playlistTrack('New', 'z'),
			}),
		);
		expect(await screen.findByLabelText('New')).toBeTruthy();
	});
});
