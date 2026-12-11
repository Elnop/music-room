import { act, renderHook } from '@testing-library/react-native';
import type * as Zustand from 'zustand';
import { useMusicControlEmitter } from '@/domains/playback/features/audio-engine/hooks/useMusicControlEmitter';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';

const mockSocket = {
	connected: true,
	on: jest.fn(),
	off: jest.fn(),
	emit: jest.fn(),
};

const mockSocketState = { socket: mockSocket, isConnected: true };
const mockAuthState = { user: { id: 'user-1' }, accessToken: 'token', isAuthenticated: true };
const mockPause = jest.fn();
const mockResume = jest.fn();
const mockPlayTrack = jest.fn();
const mockSetCurrentItem = jest.fn();
const mockSetLocal = jest.fn();

let mockReader: (() => number) | null = null;

jest.mock('@/shared/features/backend/hooks/useSocketState', () => ({
	useSocketState: (selector: (state: typeof mockSocketState) => unknown) =>
		selector(mockSocketState),
}));

jest.mock('@/shared/features/backend/hooks/useSession', () => ({
	useSession: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}));
jest.mock('@/shared/features/backend/lib/authSession', () => ({
	getSession: () => mockAuthState,
}));

jest.mock('@/domains/playback/shared/features/player/stores/playerStore', () => {
	const { createStore } = jest.requireActual<typeof Zustand>('zustand');
	return {
		playerStore: createStore(() => ({
			currentTrack: null,
			isPlaying: true,
			seekCount: 0,
			pause: (...args: unknown[]) => mockPause(...args),
			resume: (...args: unknown[]) => mockResume(...args),
			playTrack: (...args: unknown[]) => mockPlayTrack(...args),
		})),
	};
});

jest.mock('@/domains/playback/shared/features/player/lib/positionReader', () => ({
	readPositionMs: () => (mockReader ? mockReader() : null),
}));

jest.mock('@/domains/playback/shared/features/player/stores/queueStore', () => ({
	queueStore: { getState: () => ({ setCurrentItem: mockSetCurrentItem }) },
}));

jest.mock('@/domains/playback/shared/features/player/stores/connectStore', () => ({
	connectStore: { getState: () => ({ setLocal: mockSetLocal }) },
}));

jest.mock('@/shared/features/backend/deviceService', () => ({
	deviceService: {
		getDeviceInfo: jest.fn(() =>
			Promise.resolve({
				deviceId: 'device-1',
				deviceName: 'Pixel',
				platform: 'android',
				model: 'Pixel 8',
			}),
		),
	},
}));

beforeEach(() => {
	jest.clearAllMocks();
	jest.useFakeTimers();
});

afterEach(() => {
	jest.useRealTimers();
	jest.restoreAllMocks();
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
