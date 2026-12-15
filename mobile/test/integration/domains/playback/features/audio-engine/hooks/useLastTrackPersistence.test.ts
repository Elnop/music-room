import { AppState } from 'react-native';
import type { AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import { createStore } from 'zustand';
import { useLastTrackPersistence } from '@/domains/playback/features/audio-engine/hooks/useLastTrackPersistence';
import {
	LAST_TRACK_PLAY_SAVE_DELAY_MS,
	LAST_TRACK_SAVE_INTERVAL_MS,
} from '@/domains/playback/features/audio-engine/lastTrackConfig';
import type { LastTrackEntry } from '@/domains/playback/shared/features/player/types/queueTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import { notifySessionEnd } from '@test-support/mocks/shared/features/backend/lib/sessionEnd';
import { readPositionMs } from '@test-support/mocks/domains/playback/shared/features/player/lib/positionReader';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import type { UserProfile } from '@/shared/features/users/userTypes';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@/shared/features/backend/lib/sessionEnd', () =>
	require('@test-support/mocks/shared/features/backend/lib/sessionEnd'),
);
jest.mock('@/domains/playback/shared/features/player/lib/positionReader', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/lib/positionReader'),
);

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

async function saveEntry(userId: string, entry: LastTrackEntry) {
	await AsyncStorage.setItem(`zumik:lastTrack:${userId}`, JSON.stringify(entry));
}

async function loadEntry(userId: string): Promise<LastTrackEntry | null> {
	const raw = await AsyncStorage.getItem(`zumik:lastTrack:${userId}`);
	return raw === null ? null : (JSON.parse(raw) as LastTrackEntry);
}

const saved: LastTrackEntry = {
	track: {
		trackUri: 'https://soundcloud.com/artist/song',
		title: 'Song',
		artist: 'Artist',
		album: null,
		albumArt: 'https://img/art.jpg',
		durationMs: 200_000,
	},
	queueItemId: 'q1',
	positionMs: 42_000,
};

const other = {
	id: 99,
	title: 'Other',
	description: null,
	duration: 200_000,
	genre: null,
	artwork_url: 'https://img/art.jpg',
	permalink_url: 'https://soundcloud.com/artist/other',
	user: {
		id: 99,
		username: 'Artist',
		avatar_url: 'https://img/art.jpg',
		permalink_url: 'https://soundcloud.com/artist/other',
	},
	playable: true,
} as SoundCloudTrack;

const initialPlayerState = playerStore.getState();
let position = 0;
let appStateSpy: jest.SpyInstance | null = null;
let appStateListener: ((state: AppStateStatus) => void) | null = null;

const testSessionStore = createStore<SessionView>(() => ({
	user: { id: 'me' } as UserProfile,
	accessToken: 'test-token',
	isAuthenticated: true,
}));

registerAuthSession({
	store: testSessionStore,
	isTokenExpiringSoon: () => false,
	refreshAccessToken: async () => true,
});

async function mockLogout() {
	testSessionStore.setState({ user: null, accessToken: null, isAuthenticated: false });
	notifySessionEnd();
}

async function flush() {
	await act(async () => {
		for (let i = 0; i < 5; i++) await Promise.resolve();
	});
}

async function mount() {
	const view = renderHook(() => useLastTrackPersistence());
	await flush();
	return view;
}

beforeEach(() => {
	const items = new Map<string, string>();
	jest.mocked(AsyncStorage.setItem).mockImplementation(async (key, value) => {
		items.set(key, value);
	});
	jest.mocked(AsyncStorage.getItem).mockImplementation(async (key) => items.get(key) ?? null);
	jest.mocked(AsyncStorage.removeItem).mockImplementation(async (key) => {
		items.delete(key);
	});
	jest.mocked(AsyncStorage.clear).mockImplementation(async () => {
		items.clear();
	});
	position = 0;
	appStateListener = null;
	jest.mocked(readPositionMs).mockImplementation(() => position);
	appStateSpy = jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
		appStateListener = listener as (state: AppStateStatus) => void;
		return { remove: jest.fn() } as unknown as ReturnType<typeof AppState.addEventListener>;
	});
	playerStore.setState(initialPlayerState, true);
	connectStore.setState({
		target: { kind: 'local' },
		remoteStatus: null,
		controlPending: false,
	});
	testSessionStore.setState({
		user: { id: 'me' } as UserProfile,
		accessToken: 'test-token',
		isAuthenticated: true,
	});
});

afterEach(() => {
	jest.useRealTimers();
	appStateSpy?.mockRestore();
});

describe('useLastTrackPersistence restore', () => {
	it('restores the saved track, paused, without loading it', async () => {
		await saveEntry('me', saved);
		await mount();

		const state = playerStore.getState();
		expect(state.currentTrack?.permalink_url).toBe(saved.track.trackUri);
		expect(state.currentTrack?.title).toBe('Song');
		expect(state.queueItemId).toBe('q1');
		expect(state.startPositionMs).toBe(42_000);
		expect(state.playbackState).toBe('paused');
		expect(state.needsStreamLoad).toBe(true);
		expect(state.streamUrl).toBeNull();
	});

	it('leaves the player empty without an entry', async () => {
		await mount();
		expect(playerStore.getState().currentTrack).toBeNull();
	});

	it("does not restore another user's entry", async () => {
		await saveEntry('someone-else', saved);
		await mount();
		expect(playerStore.getState().currentTrack).toBeNull();
	});

	it('does not restore in remote mode', async () => {
		await saveEntry('me', saved);
		connectStore.setState({
			target: { kind: 'remote', ownerId: 'me', deviceId: 'tablet' },
			remoteStatus: null,
			controlPending: false,
		});
		await mount();
		expect(playerStore.getState().currentTrack).toBeNull();
	});

	it('keeps a track the user started before the restore resolved', async () => {
		await saveEntry('me', saved);
		renderHook(() => useLastTrackPersistence());
		act(() => playerStore.getState().playTrack(other, null));
		await flush();

		expect(playerStore.getState().currentTrack?.title).toBe('Other');
		expect((await loadEntry('me'))?.track.title).toBe('Other');
	});

	it('deletes a corrupt entry and starts empty', async () => {
		await AsyncStorage.setItem('zumik:lastTrack:me', '{oops');
		await mount();

		expect(playerStore.getState().currentTrack).toBeNull();
		expect(await AsyncStorage.getItem('zumik:lastTrack:me')).toBeNull();
	});

	it('does nothing without a user', async () => {
		testSessionStore.setState({ user: null, isAuthenticated: false });
		await saveEntry('me', saved);
		await mount();
		expect(playerStore.getState().currentTrack).toBeNull();
	});
});

describe('useLastTrackPersistence save', () => {
	it('saves on track change, with no stream URL', async () => {
		await mount();
		act(() => playerStore.getState().playTrack(other, 'q2'));
		await flush();

		expect(await loadEntry('me')).toStrictEqual({
			track: {
				trackUri: other.permalink_url,
				title: 'Other',
				artist: 'Artist',
				album: null,
				albumArt: 'https://img/art.jpg',
				durationMs: 200_000,
			},
			queueItemId: 'q2',
			positionMs: 0,
		});
		act(() => playerStore.getState().setStreamUrl('https://cf-media/stream'));
		await flush();
		expect(await AsyncStorage.getItem('zumik:lastTrack:me')).not.toContain('cf-media');
	});

	it('saves the position on pause', async () => {
		await mount();
		act(() => {
			playerStore.getState().playTrack(other, null);
			playerStore.getState().setPlaybackPlaying();
		});
		position = 75_000;
		act(() => playerStore.getState().pause());
		await flush();

		expect((await loadEntry('me'))?.positionMs).toBe(75_000);
	});

	it('saves every interval while playing', async () => {
		jest.useFakeTimers();
		await mount();
		act(() => {
			playerStore.getState().playTrack(other, null);
			playerStore.getState().setPlaybackPlaying();
		});
		await flush();
		act(() => jest.advanceTimersByTime(LAST_TRACK_PLAY_SAVE_DELAY_MS));
		await flush();
		position = 12_000;

		act(() =>
			jest.advanceTimersByTime(LAST_TRACK_SAVE_INTERVAL_MS - LAST_TRACK_PLAY_SAVE_DELAY_MS),
		);
		await flush();

		expect((await loadEntry('me'))?.positionMs).toBe(12_000);
	});

	it('saves the position after the start seek once playing', async () => {
		jest.useFakeTimers();
		await saveEntry('me', saved);
		await mount();
		act(() => {
			playerStore.getState().resume();
			playerStore.getState().setPlaybackPlaying();
		});
		await flush();
		position = 0;
		act(() => jest.advanceTimersByTime(LAST_TRACK_PLAY_SAVE_DELAY_MS - 100));
		await flush();
		expect((await loadEntry('me'))?.positionMs).toBe(42_000);

		position = 42_500;
		act(() => jest.advanceTimersByTime(100));
		await flush();
		expect((await loadEntry('me'))?.positionMs).toBe(42_500);
	});

	it('saves a seek on a restored track', async () => {
		await saveEntry('me', saved);
		await mount();
		act(() => playerStore.getState().setRestoredPosition(90_000));
		await flush();

		expect((await loadEntry('me'))?.positionMs).toBe(90_000);
	});

	it('saves when the app goes to the background', async () => {
		await mount();
		act(() => {
			playerStore.getState().playTrack(other, null);
			playerStore.getState().setPlaybackPlaying();
		});
		await flush();
		position = 33_000;

		act(() => appStateListener?.('background'));
		await flush();

		expect((await loadEntry('me'))?.positionMs).toBe(33_000);
	});

	it('deletes the entry when the player is emptied', async () => {
		await saveEntry('me', saved);
		await mount();
		act(() => playerStore.getState().setTrackUnavailableError('gone'));
		await flush();

		expect(await loadEntry('me')).toBeNull();
	});

	it('saves nothing in remote mode', async () => {
		connectStore.setState({
			target: { kind: 'remote', ownerId: 'me', deviceId: 'tablet' },
			remoteStatus: null,
			controlPending: false,
		});
		await mount();
		act(() => playerStore.getState().playTrack(other, null));
		await flush();

		expect(await loadEntry('me')).toBeNull();
	});
});

describe('logout (#312)', () => {
	it('deletes the saved entry', async () => {
		await saveEntry('me', saved);
		await mount();
		await act(async () => mockLogout());
		await flush();

		expect(await loadEntry('me')).toBeNull();
	});

	it('deletes the saved entry on a session end without logout', async () => {
		await saveEntry('me', saved);
		await mount();
		await act(async () => notifySessionEnd());
		await flush();

		expect(await loadEntry('me')).toBeNull();
	});

	it('deletes nothing when no user was signed in', async () => {
		await saveEntry('me', saved);
		testSessionStore.setState({ user: null, accessToken: null, isAuthenticated: false });
		await mount();
		await act(async () => notifySessionEnd());
		await flush();

		expect(await loadEntry('me')).not.toBeNull();
	});

	it("restores the next user's entry, never saving the previous user's track for them", async () => {
		const bTrack = { ...saved.track, trackUri: 'https://soundcloud.com/b/song', title: 'B song' };
		await saveEntry('b', { ...saved, track: bTrack });
		const view = await mount();
		act(() => {
			playerStore.getState().playTrack(other, null);
			playerStore.getState().setPlaybackPlaying();
		});
		await flush();

		await act(async () => mockLogout());
		expect(playerStore.getState().currentTrack).toBeNull();
		await act(async () =>
			testSessionStore.setState({ user: { id: 'b' } as UserProfile, isAuthenticated: true }),
		);
		view.rerender({});
		await flush();

		expect(playerStore.getState().currentTrack?.title).toBe('B song');
		expect((await loadEntry('b'))?.track.title).toBe('B song');
		expect(await loadEntry('me')).toBeNull();
	});
});
