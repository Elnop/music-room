import type { AudioPlayer as ExpoPlayer } from 'expo-audio';
import type {
	AudioPlayer,
	AudioPlayerStatus,
} from '@/domains/playback/shared/features/player/types/playerTypes';

const STATUS_EVENT = 'playbackStatusUpdate';

export class ExpoAudioPlayer implements AudioPlayer {
	private status: AudioPlayerStatus;
	private readonly listeners = new Set<() => void>();
	private release: (() => void) | null = null;
	private readonly player: ExpoPlayer;

	constructor(player: ExpoPlayer) {
		this.player = player;
		this.status = player.currentStatus;
	}

	get id(): string {
		return this.player.id;
	}

	get playing(): boolean {
		return this.player.playing;
	}

	get isLoaded(): boolean {
		return this.player.isLoaded;
	}

	get duration(): number {
		return this.player.duration;
	}

	get currentTime(): number {
		return this.player.currentTime;
	}

	get volume(): number {
		return this.player.volume;
	}

	set volume(value: number) {
		this.player.volume = value;
	}

	play(): void {
		this.player.play();
	}

	pause(): void {
		this.player.pause();
	}

	seekTo(seconds: number): Promise<void> {
		return this.player.seekTo(seconds);
	}

	subscribe = (listener: () => void): (() => void) => {
		if (this.listeners.size === 0) this.listenToPlayer();
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
			if (this.listeners.size === 0) this.stopListeningToPlayer();
		};
	};

	getStatus = (): AudioPlayerStatus => this.status;

	private listenToPlayer(): void {
		this.status = this.player.currentStatus;
		const subscription = this.player.addListener(STATUS_EVENT, (status) => {
			this.status = status;
			for (const listener of this.listeners) listener();
		});
		this.release = () => subscription.remove();
	}

	private stopListeningToPlayer(): void {
		this.release?.();
		this.release = null;
	}
}
