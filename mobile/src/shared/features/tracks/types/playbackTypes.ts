export type QueueTrack = {
	trackUri: string;
	title: string;
	artist: string;
	album: string | null;
	albumArt: string | null;
	durationMs: number;
};

export type QueueItem = {
	id: string;
	rank: string;
	track: QueueTrack;
	sourcePlaylistId: string | null;
	blockId: string | null;
	blockDetached: boolean;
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

export type OwnerQueue = {
	currentItemId: string | null;
	items: QueueItem[];
	version: number;
};

export type QueueStepOutcome = 'played' | 'stopped' | 'boundary' | 'error' | 'ignored';

export type LastTrackEntry = {
	track: QueueTrack;
	queueItemId: string | null;
	positionMs: number;
};
