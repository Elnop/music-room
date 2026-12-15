import { HtmlAudioPlayer } from '@/domains/playback/features/audio-engine/lib/HtmlAudioPlayer';
import type {
	AudioPlayer,
	PlaybackEvents,
} from '@/domains/playback/shared/features/player/types/playerTypes';
import type { StreamProtocol } from '@/shared/features/tracks/types/soundcloudTypes';
import {
	FakeMediaElement,
	autoplayRefusal,
	installFakeDocument,
} from '@test-support/fakeMediaElement';

const mockHls = {
	instances: [] as {
		loadSource: jest.Mock;
		attachMedia: jest.Mock;
		destroy: jest.Mock;
		on: jest.Mock;
	}[],
};

jest.mock('hls.js', () => {
	const Hls = jest.fn();
	Object.assign(Hls, { isSupported: () => true });
	return { __esModule: true, default: Hls, Events: { ERROR: 'hlsError' } };
});

const media = new FakeMediaElement();
installFakeDocument(media);

const STREAM = 'https://playback.media-streaming.soundcloud.cloud/abc/playlist.m3u8';

const events: PlaybackEvents = { onPlayBlocked: jest.fn(), onPlaying: jest.fn() };

const attached: HtmlAudioPlayer[] = [];

function attachedPlayer(source = STREAM, protocol: StreamProtocol = 'hls') {
	const player = new HtmlAudioPlayer(source, protocol, events);
	attached.push(player);
	player.attach();
	return player;
}

function fatalHlsError(fatal: boolean) {
	const onError = mockHls.instances[0].on.mock.calls[0][1] as (e: string, d: object) => void;
	onError('hlsError', { fatal });
}

function load(player: AudioPlayer) {
	media.loadStream(180);
	return player.getStatus();
}

beforeEach(() => {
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
	Object.assign(media, {
		nativeHls: '',
		paused: true,
		ended: false,
		readyState: 0,
		duration: Number.NaN,
	});
	media.currentTime = 0;
	media.volume = 1;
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
});

afterEach(() => {
	for (const player of attached.splice(0)) player.detach();
});

describe('HtmlAudioPlayer', () => {
	it('reports load, position, and the end of the track through its status', () => {
		const player = attachedPlayer();
		expect(player.getStatus()).toMatchObject({ isLoaded: false, playbackState: 'loading' });

		media.loadStream(180);
		expect(player.isLoaded).toBe(true);
		expect(player.getStatus()).toMatchObject({
			isLoaded: true,
			duration: 180,
			playbackState: 'ready',
		});

		void player.seekTo(42);
		media.emit('seeked');
		expect(player.getStatus().currentTime).toBe(42);

		media.finish();
		expect(player.getStatus()).toMatchObject({ didJustFinish: true, playbackState: 'ended' });
	});

	it('reports an idle status when there is no source', () => {
		const player = attachedPlayer('');

		expect(player.getStatus()).toMatchObject({ playbackState: 'idle', isLoaded: false });
	});

	it('notifies its subscribers on a media event, and stops once they unsubscribe', () => {
		const player = attachedPlayer();
		const listener = jest.fn();
		const unsubscribe = player.subscribe(listener);

		media.loadStream(180);
		expect(listener).toHaveBeenCalledWith();

		listener.mockClear();
		unsubscribe();
		media.emit('timeupdate');
		expect(listener).not.toHaveBeenCalled();
	});

	it('keeps the same status object until something changes', () => {
		const player = attachedPlayer();

		expect(player.getStatus()).toBe(player.getStatus());
		const before = player.getStatus();
		media.loadStream(180);
		expect(player.getStatus()).not.toBe(before);
	});

	it('reports a fatal stream error as failed, for the watchdog to renew the URL', () => {
		const player = attachedPlayer();
		load(player);

		fatalHlsError(false);
		expect(player.getStatus().playbackState).toBe('ready');
		fatalHlsError(true);
		expect(player.getStatus()).toMatchObject({ playbackState: 'failed', isLoaded: false });
	});

	it('plays, pauses, and sets the volume of the element', async () => {
		const player = attachedPlayer();
		load(player);

		player.play();
		await Promise.resolve();
		await Promise.resolve();
		expect(player.getStatus().playing).toBe(true);
		player.pause();
		expect(player.getStatus().playing).toBe(false);
		player.volume = 1.5;
		expect(media.volume).toBe(1);
	});

	it('tells when playback starts', async () => {
		const player = attachedPlayer();
		load(player);

		player.play();
		await Promise.resolve();
		await Promise.resolve();

		expect(events.onPlaying).toHaveBeenCalledWith();
	});

	it('gives the element to the next player, and the previous one lets go of it', async () => {
		const first = attachedPlayer();
		load(first);
		first.play();
		await Promise.resolve();
		await Promise.resolve();

		const second = attachedPlayer(`${STREAM}?next`);

		expect(second.id).not.toBe(first.id);
		expect(mockHls.instances[0].destroy).toHaveBeenCalledWith();
		expect(mockHls.instances[1].loadSource).toHaveBeenCalledWith(`${STREAM}?next`);
		expect(first.playing).toBe(false);
		first.pause();
		expect(media.pause).toHaveBeenCalledTimes(1);
	});

	it('tells when the browser refuses to play', async () => {
		media.playResult = autoplayRefusal;
		const player = attachedPlayer();
		load(player);

		player.play();
		await Promise.resolve();
		await Promise.resolve();

		expect(events.onPlayBlocked).toHaveBeenCalledTimes(1);
		expect(player.getStatus().playing).toBe(false);
	});

	it('ignores a play() interrupted by a pause', async () => {
		media.playResult = () =>
			Promise.reject(Object.assign(new Error('interrupted'), { name: 'AbortError' }));
		const player = attachedPlayer();

		player.play();
		await Promise.resolve();
		await Promise.resolve();

		expect(events.onPlayBlocked).not.toHaveBeenCalled();
	});
});
