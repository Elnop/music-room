import { act, renderHook } from '@testing-library/react-native';
import type { AlertButton } from 'react-native';
import { usePlayerAudio } from '@/domains/playback/features/audio-engine/hooks/usePlayerAudio';
import { useAutoplayPrompt } from '@/domains/playback/features/audio-engine/hooks/useAutoplayPrompt';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { autoplayStore } from '@/domains/playback/features/audio-engine/autoplayStore';
import { useMusicControlEmitter } from '@/domains/playback/features/audio-engine/hooks/useMusicControlEmitter';
import { showAlert } from '@/shared/features/alerts/showAlert';
import type { DeviceCommand } from '@/shared/features/playback/types/queueTypes';
import {
	FakeMediaElement,
	autoplayRefusal,
	installFakeDocument,
} from '@test-support/fakeMediaElement';

jest.mock('@/domains/playback/features/audio-engine/hooks/useAudioPlayer', () =>
	jest.requireActual('@/domains/playback/features/audio-engine/hooks/useAudioPlayer.web'),
);
jest.mock('@/domains/playback/features/audio-engine/hooks/useAudioPlayerStatus', () =>
	jest.requireActual('@/domains/playback/features/audio-engine/hooks/useAudioPlayerStatus.web'),
);
jest.mock('hls.js', () => ({ __esModule: true, default: { isSupported: () => false } }));
jest.mock('@/domains/playback/features/audio-engine/lib/fetchStreamUrl', () => ({
	fetchStreamUrl: () =>
		Promise.resolve({ streamUrl: 'https://cdn/stream.m3u8', expiresAt: Date.now() + 1_800_000 }),
}));
jest.mock('@/shared/features/alerts/showAlert', () => ({ showAlert: jest.fn() }));
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const mockSocket = { connected: true, on: jest.fn(), off: jest.fn(), emit: jest.fn() };
const mockSession = { user: { id: 'owner' }, accessToken: 'token', isAuthenticated: true };

jest.mock('@/shared/features/backend/hooks/useSocketState', () => ({
	useSocketState: (selector: (state: object) => unknown) =>
		selector({ socket: mockSocket, isConnected: true }),
}));
jest.mock('@/shared/features/backend/hooks/useSession', () => ({
	useSession: (selector: (state: object) => unknown) => selector(mockSession),
}));
jest.mock('@/shared/features/backend/lib/authSession', () => ({
	getSession: () => mockSession,
}));
jest.mock('@/shared/features/backend/lib/sessionEnd', () => ({
	onSessionEnd: () => () => undefined,
}));

const media = new FakeMediaElement();
installFakeDocument(media);
media.nativeHls = 'maybe';

function command(data: DeviceCommand | { action: 'play'; fromUserId: string }) {
	const call = mockSocket.on.mock.calls.find(([event]) => event === 'control:command');
	return act(async () => (call![1] as (payload: typeof data) => void)(data));
}

const playTrack: DeviceCommand = {
	action: 'play-track',
	fromUserId: 'friend',
	positionMs: 0,
	track: {
		trackUri: 'https://soundcloud.com/a/song',
		title: 'Song',
		artist: 'Artist',
		album: null,
		albumArt: null,
		durationMs: 180_000,
	},
};

function sentStatuses() {
	return mockSocket.emit.mock.calls
		.filter(([event]) => event === 'listening:update')
		.map(([, status]) => status as { track: { title: string } | null; isPlaying: boolean });
}

async function settle(ms = 500) {
	for (let elapsed = 0; elapsed < ms; elapsed += 50) {
		await act(async () => {
			jest.advanceTimersByTime(50);
			await Promise.resolve();
		});
	}
}

function useWebDevice() {
	const { player } = usePlayerAudio();
	useAutoplayPrompt(player);
	useMusicControlEmitter();
}

async function receiveTrack() {
	await command(playTrack);
	await settle(50);
	act(() => media.loadStream(180));
	await settle();
}

beforeEach(() => {
	jest.useFakeTimers();
	jest.clearAllMocks();
	Object.assign(media, { paused: true, ended: false, readyState: 0, duration: Number.NaN });
	media.playResult = () => Promise.resolve();
	media.play.mockImplementation(() =>
		media.playResult().then(() => {
			media.paused = false;
			media.ended = false;
			media.emit('play');
			media.emit('playing');
		}),
	);
	media.pause.mockImplementation(() => {
		if (media.paused) return;
		media.paused = true;
		media.emit('pause');
	});
	playerStore.setState(playerStore.getInitialState());
	autoplayStore.setState({ blocked: false });
});

afterEach(() => jest.useRealTimers());

describe('the browser as a delegated device', () => {
	it('plays, pauses, and resumes on remote commands, and reports it', async () => {
		const { unmount } = renderHook(() => useWebDevice());
		await settle();

		await receiveTrack();
		expect(media.src).toBe('https://cdn/stream.m3u8');
		expect(media.paused).toBe(false);
		expect(sentStatuses().at(-1)).toMatchObject({ track: { title: 'Song' }, isPlaying: true });

		await command({ action: 'pause', fromUserId: 'friend' });
		await settle();
		expect(media.paused).toBe(true);
		expect(sentStatuses().at(-1)).toMatchObject({ isPlaying: false });

		await command({ action: 'play', fromUserId: 'friend' });
		await settle();
		expect(media.paused).toBe(false);
		expect(sentStatuses().at(-1)).toMatchObject({ isPlaying: true });
		unmount();
	});

	it('never reports a playback the browser refused, and plays after the click', async () => {
		media.playResult = autoplayRefusal;
		const { unmount } = renderHook(() => useWebDevice());
		await settle();

		await receiveTrack();

		expect(media.play).toHaveBeenCalledWith();
		expect(playerStore.getState().playbackState).toBe('paused');
		expect(sentStatuses().some((status) => status.isPlaying)).toBe(false);
		expect(sentStatuses().at(-1)).toMatchObject({ track: { title: 'Song' }, isPlaying: false });
		const [title, , buttons] = (showAlert as jest.Mock).mock.calls[0] as [
			string,
			string,
			AlertButton[],
		];
		expect(title).toBe('Cliquer pour activer le son');

		media.playResult = () => Promise.resolve();
		const activateSound = buttons.find((button) => button.text === 'Activer le son');
		await act(async () => activateSound?.onPress?.());
		await settle();

		expect(media.paused).toBe(false);
		expect(autoplayStore.getState().blocked).toBe(false);
		expect(sentStatuses().at(-1)).toMatchObject({ isPlaying: true });
		unmount();
	});
});
