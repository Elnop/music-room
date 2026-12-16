export type StreamWatch = {
	loadedId: number | string | null;
	handledId: number | string | null;
	lastPositionMs: number;
};

export type WatchedStatus = {
	id: number | string | undefined;
	playbackState: string | undefined;
	isLoaded: boolean;
	currentTime: number;
};

export type NextQueueItem = {
	currentId: string | null;
	playingItemId: string | null;
	id: string | null;
	permalink: string | null;
	key: string | null;
	stepping: boolean;
};
