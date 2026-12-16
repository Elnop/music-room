import type { ListeningStatus } from '@/domains/playback/shared/features/player/types/listeningTypes';
import type { AddQueueItemBody, QueueTrack } from '@/shared/features/tracks/types/playbackTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import type { StoreApi } from 'zustand';

export type { ListeningStatus };

export type QueueItem = {
	id: string;
	rank: string;
	track: QueueTrack;
	sourcePlaylistId: string | null;
	blockId: string | null;
	blockDetached: boolean;
};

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

export type QueueState = {
	ownerId: string;
	version: number;
	currentItemId: string | null;
	items: QueueItem[];
};

export type QueueStepBoundary = 'QUEUE_END' | 'QUEUE_START';

export type QueueStepResult =
	{ ok: true; state: QueueState } | { ok: false; code: QueueStepBoundary };

export type TransferRequest = {
	targetUserId: string;
	targetDeviceId: string;
	positionMs: number;
	playing: { queueItemId: string } | { track: AddQueueItemBody };
	source?: { userId: string; deviceId: string };
};

export type TransferResult = {
	ownerId: string;
	deviceId: string;
	queue: QueueState | null;
};

export type QueuePlayCommand = {
	action: 'play-item';
	fromUserId: string;
	item: QueueItem;
	positionMs: number;
	version: number;
};

export type QueueTrackCommand = {
	action: 'play-track';
	fromUserId: string;
	track: QueueTrack;
	positionMs: number;
};

export type DevicePauseCommand = {
	action: 'pause';
	fromUserId: string;
};

export type DeviceCommand = QueuePlayCommand | QueueTrackCommand | DevicePauseCommand;

export type RemoteTarget = {
	kind: 'remote';
	ownerId: string;
	deviceId: string;
	ownerUsername?: string | undefined;
};

export type ConnectTarget = { kind: 'local' } | RemoteTarget;

export type QueueCallTarget = {
	ownerId?: string | undefined;
	deviceId?: string | undefined;
};

export type ActionScope = {
	ownerId: string | null;
	remote: boolean;
	call: QueueCallTarget;
};

export type StepOptions = {
	errorMessage?: string | ((error: unknown) => string);
	stopWhenEmpty?: boolean;
};

export type ConnectState = {
	target: ConnectTarget;
	remoteStatus: ListeningStatus | null;
	controlPending: boolean;
	setRemote: (target: Omit<RemoteTarget, 'kind'>) => void;
	setLocal: (message?: string) => void;
	setRemoteStatus: (status: ListeningStatus | null) => void;
	setControlPending: (pending: boolean) => void;
};

export type QueueStoreState = {
	queues: Record<string, OwnerQueue>;
	loaded: boolean;
	load: (ownerId?: string) => Promise<void>;
	applyState: (state: QueueState) => void;
	setCurrentItem: (ownerId: string, itemId: string, version: number) => void;
	forget: (ownerId: string) => void;
	reset: () => void;
	next: () => Promise<QueueStepOutcome>;
	previous: () => Promise<QueueStepOutcome>;
	addItem: (track: AddQueueItemBody) => Promise<boolean>;
	playNext: (track: AddQueueItemBody) => Promise<boolean>;
	playItem: (itemId: string) => Promise<QueueStepOutcome>;
	removeItem: (itemId: string) => Promise<boolean>;
	moveItem: (itemId: string, afterItemId: string | null) => Promise<boolean>;
	playPlaylist: (playlistId: string, startTrackId?: string) => Promise<QueueStepOutcome>;
	playListTrack: (track: SoundCloudTrack) => Promise<void>;
};

export type QueueSet = StoreApi<QueueStoreState>['setState'];

export type QueueGet = StoreApi<QueueStoreState>['getState'];
