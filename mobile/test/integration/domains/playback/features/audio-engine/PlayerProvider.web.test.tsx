import { act, render } from '@testing-library/react-native';
import type { AlertButton } from 'react-native';
import { PlayerProvider } from '@/domains/playback/features/audio-engine/PlayerProvider';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { autoplayStore } from '@/domains/playback/features/audio-engine/autoplayStore';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import { showAlert } from '@test-support/mocks/shared/features/alerts/showAlert';
import { fetchStreamUrl } from '@test-support/mocks/domains/playback/features/audio-engine/lib/fetchStreamUrl';
import { MediaSessionBridgeContainer } from '@test-support/mocks/domains/playback/features/audio-engine/features/media-session/MediaSessionBridgeContainer';
import {
	FakeMediaElement,
	autoplayRefusal,
	installFakeDocument,
} from '@test-support/fakeMediaElement';

jest.mock('hls.js', () => ({ __esModule: true, default: { isSupported: () => false } }));
jest.mock('@/domains/playback/features/audio-engine/lib/fetchStreamUrl', () =>
	require('@test-support/mocks/domains/playback/features/audio-engine/lib/fetchStreamUrl'),
);
jest.mock('@/shared/features/alerts/showAlert', () =>
	require('@test-support/mocks/shared/features/alerts/showAlert'),
);
jest.mock(
	'@/domains/playback/features/audio-engine/features/media-session/MediaSessionBridgeContainer',
	() =>
		require('@test-support/mocks/domains/playback/features/audio-engine/features/media-session/MediaSessionBridgeContainer'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const media = new FakeMediaElement();
installFakeDocument(media);
media.nativeHls = 'maybe';

const STREAM_URL = 'https://cdn/stream.m3u8';
const track = {
	id: 7,
	title: 'Song',
	permalink_url: 'https://soundcloud.com/a/song',
	duration: 180_000,
	user: { id: 1, username: 'artist', avatar_url: null, permalink_url: '' },
	playable: true,
} as SoundCloudTrack;

async function settle(ms = 500) {
	for (let elapsed = 0; elapsed < ms; elapsed += 50) {
		await act(async () => {
			jest.advanceTimersByTime(50);
			await Promise.resolve();
		});
	}
}

async function startTrack() {
	await act(async () => playerStore.getState().playTrack(track, 'q7'));
	await settle(50);
	act(() => media.loadStream(180));
	await settle();
}

beforeEach(() => {
	jest.useFakeTimers();
	jest.mocked(MediaSessionBridgeContainer).mockReturnValue(null);
	jest.mocked(fetchStreamUrl).mockImplementation(() =>
		Promise.resolve({
			streamUrl: STREAM_URL,
			protocol: 'hls',
			expiresAt: Date.now() + 1_800_000,
		}),
	);
	Object.assign(media, {
		src: '',
		paused: true,
		ended: false,
		readyState: 0,
		duration: Number.NaN,
	});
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

describe('PlayerProvider in the browser', () => {
	it('loads the stream of the track into the element and plays it', async () => {
		const view = render(<PlayerProvider>{null}</PlayerProvider>);

		await startTrack();

		expect(media.src).toBe(STREAM_URL);
		expect(media.paused).toBe(false);
		expect(playerStore.getState().playbackState).toBe('playing');
		view.unmount();
	});

	it('pauses and resumes the element with the store', async () => {
		const view = render(<PlayerProvider>{null}</PlayerProvider>);
		await startTrack();

		await act(async () => playerStore.getState().pause());
		expect(media.paused).toBe(true);

		await act(async () => playerStore.getState().resume());
		await settle();
		expect(media.paused).toBe(false);
		view.unmount();
	});

	it('pauses the store and asks for a click when the browser refuses to play', async () => {
		media.playResult = autoplayRefusal;
		const view = render(<PlayerProvider>{null}</PlayerProvider>);

		await startTrack();

		expect(media.play).toHaveBeenCalledWith();
		expect(playerStore.getState().playbackState).toBe('paused');
		expect(autoplayStore.getState().blocked).toBe(true);
		expect(showAlert).toHaveBeenCalledTimes(1);
		expect(jest.mocked(showAlert).mock.calls[0][0]).toBe('Cliquer pour activer le son');
		view.unmount();
	});

	it('plays after the click on the prompt, and the store resumes', async () => {
		media.playResult = autoplayRefusal;
		const view = render(<PlayerProvider>{null}</PlayerProvider>);
		await startTrack();
		const buttons = jest.mocked(showAlert).mock.calls[0][2] as AlertButton[];

		media.playResult = () => Promise.resolve();
		const activateSound = buttons.find((button) => button.text === 'Activer le son');
		await act(async () => activateSound?.onPress?.());
		await settle();

		expect(media.paused).toBe(false);
		expect(autoplayStore.getState().blocked).toBe(false);
		expect(playerStore.getState().playbackState).toBe('playing');
		view.unmount();
	});
});
