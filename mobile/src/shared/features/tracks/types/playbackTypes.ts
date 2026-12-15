export type QueueTrack = {
	trackUri: string;
	title: string;
	artist: string;
	album: string | null;
	albumArt: string | null;
	durationMs: number;
};

export type AddQueueItemBody = {
	trackUri: string;
	title: string;
	artist: string;
	album?: string | undefined;
	albumArt?: string | undefined;
	durationMs: number;
	next?: boolean | undefined;
};

export type PlaybackState = 'idle' | 'loading' | 'ready' | 'playing' | 'paused';
