import { act, renderHook } from '@testing-library/react-native';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { autoplayStore } from '@/domains/playback/features/audio-engine/autoplayStore';
import type {
	SoundCloudTrack,
	StreamProtocol,
} from '@/shared/features/tracks/types/soundcloudTypes';
import {
	FakeMediaElement,
	autoplayRefusal,
	installFakeDocument,
} from '@test-support/fakeMediaElement';
import { useAudioPlayer } from '@/domains/playback/features/audio-engine/hooks/useAudioPlayer.web';
import { useAudioPlayerStatus } from '@/domains/playback/features/audio-engine/hooks/useAudioPlayerStatus.web';

const mockHls = {
	instances: [] as {
		loadSource: jest.Mock;
		attachMedia: jest.Mock;
		destroy: jest.Mock;
		on: jest.Mock;
	}[],
	supported: true,
};

jest.mock('hls.js', () => {
	const Hls = jest.fn();
	Object.assign(Hls, { isSupported: () => mockHls.supported });
	return { __esModule: true, default: Hls, Events: { ERROR: 'hlsError' } };
});

jest.mock('expo-audio', () => {
	throw new Error('the web variant must not load expo-audio');
});

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const media = new FakeMediaElement();
installFakeDocument(media);

const STREAM = 'https://playback.media-streaming.soundcloud.cloud/abc/playlist.m3u8';
const PROGRESSIVE = 'https://cf-media.sndcdn.com/abc.128.mp3';
const track = {
	id: 7,
	title: 'Song',
	permalink_url: 'https://soundcloud.com/a/song',
} as SoundCloudTrack;

function renderPlayer(source = STREAM, protocol: StreamProtocol = 'hls') {
	return renderHook(
		({ url, kind }: { url: string; kind: StreamProtocol }) => {
			const player = useAudioPlayer(url, kind);
			return { player, status: useAudioPlayerStatus(player) };
		},
		{ initialProps: { url: source, kind: protocol } },
	);
}

beforeEach(() => {
	jest.clearAllMocks();
	jest.requireMock<{ default: jest.Mock }>('hls.js').default.mockImplementation(() => {
		const instance = {
			loadSource: jest.fn(),
			attachMedia: jest.fn(),
			destroy: jest.fn(),
			on: jest.fn(),
		};
		mockHls.instances.push(instance);
		return instance;
	});
	mockHls.instances = [];
	mockHls.supported = true;
	Object.assign(media, {
		nativeHls: '',
		paused: true,
		ended: false,
		readyState: 0,
		duration: Number.NaN,
	});
	media.currentTime = 0;
	media.error = null;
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

describe('useAudioPlayer (web)', () => {
	it('feeds the HLS stream through hls.js when the browser cannot read it', () => {
		const { unmount } = renderPlayer();

		expect(mockHls.instances).toHaveLength(1);
		expect(mockHls.instances[0].loadSource).toHaveBeenCalledWith(STREAM);
		expect(mockHls.instances[0].attachMedia).toHaveBeenCalledWith(media);
		unmount();
		expect(mockHls.instances[0].destroy).toHaveBeenCalledWith();
	});

	it('hands the stream to a browser that reads HLS itself', () => {
		media.nativeHls = 'maybe';
		const { unmount } = renderPlayer();

		expect(mockHls.instances).toHaveLength(0);
		expect(media.src).toBe(STREAM);
		unmount();
		expect(media.src).toBe('');
	});

	it('hands a progressive file to the element without hls.js', () => {
		const { unmount } = renderPlayer(PROGRESSIVE, 'progressive');

		expect(mockHls.instances).toHaveLength(0);
		expect(media.src).toBe(PROGRESSIVE);
		unmount();
		expect(media.src).toBe('');
	});

	it('switches from hls.js to the element when the next stream is progressive', () => {
		const { rerender, unmount } = renderPlayer();

		rerender({ url: PROGRESSIVE, kind: 'progressive' });

		expect(mockHls.instances).toHaveLength(1);
		expect(mockHls.instances[0].destroy).toHaveBeenCalledWith();
		expect(media.src).toBe(PROGRESSIVE);
		unmount();
	});

	it('reports load, position, and the end of the track', () => {
		const { result, unmount } = renderPlayer();
		expect(result.current.status).toMatchObject({ isLoaded: false, playbackState: 'loading' });

		act(() => media.loadStream(180));
		expect(result.current.player.isLoaded).toBe(true);
		expect(result.current.status).toMatchObject({
			isLoaded: true,
			duration: 180,
			playbackState: 'ready',
		});

		act(() => {
			void result.current.player.seekTo(42);
			media.emit('seeked');
		});
		expect(result.current.status.currentTime).toBe(42);

		act(() => media.finish());
		expect(result.current.status).toMatchObject({ didJustFinish: true, playbackState: 'ended' });
		unmount();
	});

	it('reports a fatal stream error as failed, for the watchdog to renew the URL', () => {
		const { result, unmount } = renderPlayer();
		act(() => media.loadStream(180));
		const onError = mockHls.instances[0].on.mock.calls[0][1] as (e: string, d: object) => void;

		act(() => onError('hlsError', { fatal: false }));
		expect(result.current.status.playbackState).toBe('ready');
		act(() => onError('hlsError', { fatal: true }));
		expect(result.current.status).toMatchObject({ playbackState: 'failed', isLoaded: false });
		unmount();
	});

	it('plays, pauses, and sets the volume of the element', async () => {
		const { result, unmount } = renderPlayer();
		act(() => media.loadStream(180));

		await act(async () => result.current.player.play());
		expect(result.current.status.playing).toBe(true);
		act(() => result.current.player.pause());
		expect(result.current.status.playing).toBe(false);
		result.current.player.volume = 1.5;
		expect(media.volume).toBe(1);
		unmount();
	});

	it('gives the element to the next stream, and the previous player lets go of it', async () => {
		const { result, rerender, unmount } = renderPlayer();
		const first = result.current.player;
		act(() => media.loadStream(180));
		await act(async () => first.play());

		rerender({ url: `${STREAM}?next`, kind: 'hls' });

		expect(result.current.player.id).not.toBe(first.id);
		expect(mockHls.instances[0].destroy).toHaveBeenCalledWith();
		expect(mockHls.instances[1].loadSource).toHaveBeenCalledWith(`${STREAM}?next`);
		expect(first.playing).toBe(false);
		first.pause();
		expect(media.pause).toHaveBeenCalledTimes(1);
		unmount();
	});

	it('pauses the store and asks for a click when the browser refuses to play', async () => {
		act(() => {
			playerStore.getState().playTrack(track, 'q7');
			playerStore.getState().setPlaybackPlaying();
		});
		media.playResult = autoplayRefusal;
		const { result, unmount } = renderPlayer();
		act(() => media.loadStream(180));

		await act(async () => result.current.player.play());

		expect(autoplayStore.getState().blocked).toBe(true);
		expect(playerStore.getState()).toMatchObject({ playbackState: 'paused', isPlaying: false });
		expect(result.current.status.playing).toBe(false);

		media.playResult = () => Promise.resolve();
		await act(async () => result.current.player.play());
		expect(autoplayStore.getState().blocked).toBe(false);
		unmount();
	});

	it('ignores a play() interrupted by a pause', async () => {
		act(() => {
			playerStore.getState().playTrack(track, 'q7');
			playerStore.getState().setPlaybackPlaying();
		});
		media.playResult = () =>
			Promise.reject(Object.assign(new Error('interrupted'), { name: 'AbortError' }));
		const { result, unmount } = renderPlayer();

		await act(async () => result.current.player.play());

		expect(autoplayStore.getState().blocked).toBe(false);
		expect(playerStore.getState().playbackState).toBe('playing');
		unmount();
	});
});
