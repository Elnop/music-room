import type {
	AudioPlayer,
	AudioPlayerStatus,
	PlaybackEvents,
} from '@/domains/playback/shared/features/player/types/playerTypes';
import type { StreamProtocol } from '@/shared/features/tracks/types/soundcloudTypes';
import {
	mediaElement,
	setMediaEventHandler,
} from '@/domains/playback/features/audio-engine/lib/mediaElement';
import type { MediaElement } from '@/domains/playback/features/audio-engine/types/mediaElementTypes';
import { attachStream } from '@/domains/playback/features/audio-engine/lib/attachStream';

const HAVE_METADATA = 1;
const HAVE_FUTURE_DATA = 3;

let ownerId: number | null = null;
let detachOwner: (() => void) | null = null;
let nextId = 1;

function isAutoplayRefusal(error: unknown) {
	return (error as { name?: unknown } | null)?.name === 'NotAllowedError';
}

export class HtmlAudioPlayer implements AudioPlayer {
	readonly id = nextId++;
	private releaseStream: (() => void) | null = null;
	private failed = false;
	private lastTime = 0;
	private status: AudioPlayerStatus;
	private readonly listeners = new Set<() => void>();
	private readonly onFatal = () => this.handleMediaEvent('fatal');
	private readonly source: string;
	private readonly protocol: StreamProtocol;
	private readonly events: PlaybackEvents;

	constructor(source: string, protocol: StreamProtocol, events: PlaybackEvents) {
		this.source = source;
		this.protocol = protocol;
		this.events = events;
		this.status = this.readStatus();
	}

	attach(): void {
		if (ownerId === this.id) return;
		detachOwner?.();
		ownerId = this.id;
		detachOwner = () => this.detach();
		setMediaEventHandler((type) => this.handleMediaEvent(type));
		this.failed = false;
		if (this.source) {
			this.releaseStream = attachStream(mediaElement(), this.source, this.protocol, this.onFatal);
		}
		this.publish();
	}

	detach(): void {
		if (ownerId !== this.id) return;
		ownerId = null;
		detachOwner = null;
		setMediaEventHandler(null);
		mediaElement().pause();
		this.releaseStream?.();
		this.releaseStream = null;
		this.publish();
	}

	get playing(): boolean {
		const media = this.media();
		return media !== null && !media.paused && !media.ended;
	}

	get isLoaded(): boolean {
		const media = this.media();
		return media !== null && !this.failed && media.readyState >= HAVE_METADATA;
	}

	get duration(): number {
		const duration = this.media()?.duration ?? 0;
		return Number.isFinite(duration) && duration > 0 ? duration : 0;
	}

	get currentTime(): number {
		return this.media()?.currentTime ?? this.lastTime;
	}

	get volume(): number {
		return mediaElement().volume;
	}

	set volume(value: number) {
		mediaElement().volume = Math.min(1, Math.max(0, value));
	}

	play(): void {
		this.media()
			?.play()
			.catch((error) => {
				if (isAutoplayRefusal(error)) this.events.onPlayBlocked();
			});
	}

	pause(): void {
		this.media()?.pause();
	}

	seekTo(seconds: number): Promise<void> {
		const media = this.media();
		if (media) media.currentTime = seconds;
		return Promise.resolve();
	}

	subscribe = (listener: () => void): (() => void) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};

	getStatus = (): AudioPlayerStatus => this.status;

	private handleMediaEvent(type: string): void {
		if (type === 'fatal' || (type === 'error' && mediaElement().error)) this.failed = true;
		if (type === 'playing') this.events.onPlaying();
		this.publish();
	}

	private media(): MediaElement | null {
		return ownerId === this.id ? mediaElement() : null;
	}

	private publish(): void {
		this.lastTime = this.currentTime;
		this.status = this.readStatus();
		for (const listener of this.listeners) listener();
	}

	private readStatus(): AudioPlayerStatus {
		const media = this.media();
		const readyState = media?.readyState ?? 0;
		const isLoaded = this.isLoaded;
		const didJustFinish = media?.ended ?? false;
		let playbackState = 'loading';
		if (!this.source) playbackState = 'idle';
		else if (this.failed) playbackState = 'failed';
		else if (didJustFinish) playbackState = 'ended';
		else if (isLoaded) playbackState = readyState >= HAVE_FUTURE_DATA ? 'ready' : 'buffering';
		return {
			id: this.id,
			playing: this.playing,
			isLoaded,
			isBuffering: this.playing && readyState < HAVE_FUTURE_DATA,
			duration: this.duration,
			currentTime: this.currentTime,
			didJustFinish,
			playbackState,
		};
	}
}
