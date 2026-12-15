import { act, renderHook } from '@testing-library/react-native';
import { createStore } from 'zustand';
import { useMusicControlEmitter } from '@/domains/playback/domains/control-delegation/features/remote-device/hooks/useMusicControlEmitter';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';
import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';
import { socketStore } from '@/shared/features/backend/socketStore';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import { readPositionMs } from '@test-support/mocks/domains/playback/shared/features/player/lib/positionReader';
import type { SessionUser, SessionView } from '@/shared/features/backend/types/sessionTypes';
import type { SocketState } from '@/shared/features/backend/types/socketTypes';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@/domains/playback/shared/features/player/lib/positionReader', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/lib/positionReader'),
);

const mockSocket = {
	connected: true,
	on: jest.fn(),
	off: jest.fn(),
	emit: jest.fn(),
};

const mockPause = jest.fn();
const mockResume = jest.fn();
const mockPlayTrack = jest.fn();
const mockSetCurrentItem = jest.fn();
const mockSetLocal = jest.fn();

let mockReader: (() => number) | null = null;

registerAuthSession({
	store: createStore<SessionView>(() => ({
		user: { id: 'user-1' } as SessionUser,
		accessToken: 'token',
		isAuthenticated: true,
	})),
	isTokenExpiringSoon: () => false,
	refreshAccessToken: async () => true,
});

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const initialPlayerState = playerStore.getState();
const initialQueueState = queueStore.getState();
const initialConnectState = connectStore.getState();

beforeEach(() => {
	jest.clearAllMocks();
	jest.useFakeTimers();
	jest.mocked(readPositionMs).mockImplementation(() => (mockReader ? mockReader() : null));
	socketStore.setState({
		socket: mockSocket as unknown as SocketState['socket'],
		isConnected: true,
	});
	playerStore.setState(
		{
			...initialPlayerState,
			currentTrack: null,
			isPlaying: true,
			seekCount: 0,
			pause: mockPause,
			resume: mockResume,
			playTrack: mockPlayTrack,
		},
		true,
	);
	queueStore.setState({ ...initialQueueState, setCurrentItem: mockSetCurrentItem }, true);
	connectStore.setState({ ...initialConnectState, setLocal: mockSetLocal }, true);
});

afterEach(() => {
	jest.useRealTimers();
	socketStore.setState({ socket: null, isConnected: false });
	playerStore.setState(initialPlayerState, true);
	queueStore.setState(initialQueueState, true);
	connectStore.setState(initialConnectState, true);
});

describe('useMusicControlEmitter', () => {
	it('emits no auth:register and no device in listening:update', async () => {
		const { unmount } = renderHook(() => useMusicControlEmitter());
		await act(async () => {
			await Promise.resolve();
		});
		await act(async () => {
			jest.advanceTimersByTime(500);
		});

		const events = mockSocket.emit.mock.calls.map((call) => call[0]);
		expect(events).not.toContain('auth:register');
		expect(mockSocket.emit).toHaveBeenCalledWith('listening:update', {
			track: null,
			isPlaying: true,
			positionMs: 0,
		});

		unmount();
	});

	it('sends the rounded position of the registered reader', async () => {
		mockReader = () => 12_345.6;
		const { unmount } = renderHook(() => useMusicControlEmitter());
		await act(async () => {
			await Promise.resolve();
		});
		await act(async () => {
			jest.advanceTimersByTime(500);
		});

		expect(mockSocket.emit).toHaveBeenCalledWith('listening:update', {
			track: null,
			isPlaying: true,
			positionMs: 12_346,
		});

		unmount();
		mockReader = null;
	});

	it('sends 0 when the reader returns a non-finite position', async () => {
		mockReader = () => Number.NaN;
		const { unmount } = renderHook(() => useMusicControlEmitter());
		await act(async () => {
			await Promise.resolve();
		});
		await act(async () => {
			jest.advanceTimersByTime(500);
		});

		expect(mockSocket.emit).toHaveBeenCalledWith('listening:update', {
			track: null,
			isPlaying: true,
			positionMs: 0,
		});

		unmount();
		mockReader = null;
	});

	it('emits again with the new position when a seek happens', async () => {
		let position = 1000;
		mockReader = () => position;
		const { unmount } = renderHook(() => useMusicControlEmitter());
		await act(async () => {
			await Promise.resolve();
		});
		await act(async () => {
			jest.advanceTimersByTime(500);
		});
		mockSocket.emit.mockClear();

		position = 60_000;
		await act(async () => {
			playerStore.setState({ seekCount: 1 });
		});
		await act(async () => {
			jest.advanceTimersByTime(200);
		});

		expect(mockSocket.emit).toHaveBeenCalledWith('listening:update', {
			track: null,
			isPlaying: true,
			positionMs: 60_000,
		});

		unmount();
		playerStore.setState({ seekCount: 0 });
		mockReader = null;
	});
});

describe('useMusicControlEmitter control:command', () => {
	const queueTrack = {
		trackUri: 'https://soundcloud.com/artist/song',
		title: 'Song',
		artist: 'Artist',
		album: null,
		albumArt: null,
		durationMs: 200_000,
	};

	async function commandHandler() {
		const rendered = renderHook(() => useMusicControlEmitter());
		await act(async () => {
			await Promise.resolve();
		});
		const calls = mockSocket.on.mock.calls.filter((call) => call[0] === 'control:command');
		return { ...rendered, handle: calls[calls.length - 1][1] as (data: unknown) => void };
	}

	it('plays a play-item from its position, marks it current and goes back to local', async () => {
		const { handle, unmount } = await commandHandler();
		const item = {
			id: 'item-1',
			rank: 'a',
			track: queueTrack,
			sourcePlaylistId: null,
			blockId: null,
			blockDetached: false,
		};
		handle({ action: 'play-item', fromUserId: 'friend', item, positionMs: 42_000, version: 7 });

		expect(mockPlayTrack).toHaveBeenCalledWith(
			expect.objectContaining({ title: 'Song', permalink_url: queueTrack.trackUri }),
			'item-1',
			42_000,
		);
		expect(mockSetCurrentItem).toHaveBeenCalledWith('user-1', 'item-1', 7);
		expect(mockSetLocal).toHaveBeenCalledWith();
		unmount();
	});

	it('plays a play-track from its position, with no queue item', async () => {
		const { handle, unmount } = await commandHandler();
		handle({ action: 'play-track', fromUserId: 'friend', track: queueTrack, positionMs: 5000 });

		expect(mockPlayTrack).toHaveBeenCalledWith(
			expect.objectContaining({ title: 'Song' }),
			undefined,
			5000,
		);
		expect(mockSetCurrentItem).not.toHaveBeenCalled();
		expect(mockSetLocal).toHaveBeenCalledWith();
		unmount();
	});

	it('still pauses and resumes', async () => {
		const { handle, unmount } = await commandHandler();
		handle({ action: 'pause', fromUserId: 'friend' });
		handle({ action: 'play', fromUserId: 'friend' });
		expect(mockPause).toHaveBeenCalledWith();
		expect(mockResume).toHaveBeenCalledWith();
		expect(mockSetLocal).not.toHaveBeenCalled();
		unmount();
	});
});

describe('useMusicControlEmitter remote command to socket report', () => {
	const remoteTrack = {
		trackUri: 'https://soundcloud.com/artist/song',
		title: 'Song',
		artist: 'Artist',
		album: null,
		albumArt: null,
		durationMs: 180_000,
	};

	function reportedStatuses() {
		return mockSocket.emit.mock.calls
			.filter(([event]) => event === 'listening:update')
			.map(([, status]) => status as { track: { title: string } | null; isPlaying: boolean });
	}

	async function receive(handle: (data: unknown) => void, command: object) {
		await act(async () => handle(command));
		await act(async () => {
			jest.advanceTimersByTime(500);
		});
	}

	async function emitterHandler() {
		const rendered = renderHook(() => useMusicControlEmitter());
		await act(async () => {
			await Promise.resolve();
		});
		const calls = mockSocket.on.mock.calls.filter((call) => call[0] === 'control:command');
		const handle = calls[calls.length - 1][1] as (data: unknown) => void;
		mockSocket.emit.mockClear();
		return { ...rendered, handle };
	}

	beforeEach(() => {
		mockPlayTrack.mockImplementation((track) =>
			playerStore.setState({ currentTrack: track, isPlaying: true }),
		);
		mockPause.mockImplementation(() => playerStore.setState({ isPlaying: false }));
		mockResume.mockImplementation(() => playerStore.setState({ isPlaying: true }));
		playerStore.setState({ isPlaying: false });
	});

	it('reports the track a friend plays, then the pause and the resume', async () => {
		const { handle, unmount } = await emitterHandler();

		await receive(handle, { action: 'play-track', fromUserId: 'friend', track: remoteTrack });
		expect(reportedStatuses().at(-1)).toMatchObject({
			track: { title: 'Song' },
			isPlaying: true,
		});

		await receive(handle, { action: 'pause', fromUserId: 'friend' });
		expect(reportedStatuses().at(-1)).toMatchObject({ isPlaying: false });

		await receive(handle, { action: 'play', fromUserId: 'friend' });
		expect(reportedStatuses().at(-1)).toMatchObject({
			track: { title: 'Song' },
			isPlaying: true,
		});
		unmount();
	});

	it('never reports a refused playback, then reports it after the click', async () => {
		const { handle, unmount } = await emitterHandler();

		await act(async () => {
			handle({ action: 'play-track', fromUserId: 'friend', track: remoteTrack });
			playerStore.getState().pause();
		});
		await act(async () => {
			jest.advanceTimersByTime(500);
		});

		expect(reportedStatuses().some((status) => status.isPlaying)).toBe(false);
		expect(reportedStatuses().at(-1)).toMatchObject({
			track: { title: 'Song' },
			isPlaying: false,
		});

		await act(async () => playerStore.getState().resume());
		await act(async () => {
			jest.advanceTimersByTime(500);
		});
		expect(reportedStatuses().at(-1)).toMatchObject({ isPlaying: true });
		unmount();
	});
});
