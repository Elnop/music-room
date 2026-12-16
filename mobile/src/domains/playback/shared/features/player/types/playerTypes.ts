import type { StreamProtocol } from '@/shared/features/tracks/types/soundcloudTypes';

export type AudioPlayer = {
	readonly id: number | string;
	readonly playing: boolean;
	readonly isLoaded: boolean;
	readonly duration: number;
	readonly currentTime: number;
	volume: number;
	play: () => void;
	pause: () => void;
	seekTo: (seconds: number) => Promise<void>;
	subscribe: (listener: () => void) => () => void;
	getStatus: () => AudioPlayerStatus;
};

export type AudioPlayerStatus = {
	id: number | string;
	playing: boolean;
	isLoaded: boolean;
	isBuffering: boolean;
	duration: number;
	currentTime: number;
	didJustFinish: boolean;
	playbackState: string;
};

export type PlayerContextValue = {
	player: AudioPlayer;
	loading: boolean;
	error: string | null;
	seekTo: (seconds: number) => void;
};

export type StreamFetchResult = {
	streamUrl: string;
	protocol: StreamProtocol;
	expiresAt: number | null;
};

export type PrefetchedStream = StreamFetchResult & {
	queueItemId: string;
	permalink: string;
};

export type NowPlayingTrack = {
	id: number;
	title: string;
	artist: string;
	artworkUrl: string | null;
};

export type NowPlaying = {
	isRemote: boolean;
	track: NowPlayingTrack | null;
	isPlaying: boolean;
	isLoading: boolean;
	canToggle: boolean;
	positionMs: number;
	durationMs: number | null;
	deviceLabel: string | null;
	toggle: () => void;
	next: () => void;
	previous: () => void;
	hasNext: boolean;
	hasPrevious: boolean;
};

export type PlaybackEvents = {
	onPlayBlocked: () => void;
	onPlaying: () => void;
};

export type AutoplayState = {
	blocked: boolean;
	setBlocked: (blocked: boolean) => void;
};

export type StreamLoadWatch = {
	trackId: number | null;
	tried: boolean;
	loadCounter: number;
	poll: ReturnType<typeof setInterval> | null;
	timeout: ReturnType<typeof setTimeout> | null;
};

export type PlaybackControls = {
	nowPlaying: NowPlaying;
	currentTime: number;
	duration: number | null;
	playDisabled: boolean;
	canGoPrevious: boolean;
	canGoNext: boolean;
	handlePlayPause: () => void;
	handlePrevious: () => void;
	handleNext: () => void;
	sliderDisabled: boolean;
	handleSeek: (value: number) => void;
	handleSliderAction: (actionName: string) => void;
};
