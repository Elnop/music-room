import type { PlayerSheets } from '@/domains/playback/shared/features/full-screen-sheet/playerSheetsTypes';
import type { NowPlayingTrack } from '@/domains/playback/shared/features/player/types/playerTypes';
import type { QueueItem } from '@/domains/playback/shared/features/player/types/queueTypes';
import type { AddQueueItemBody, QueueTrack } from '@/shared/features/tracks/types/playbackTypes';
import type {
	TrackActionsSheetComponent,
	TrackActionsStart,
} from '@/shared/features/tracks/types/trackActionsSheetTypes';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import type { Track } from '@/shared/features/tracks/types/trackTypes';

export type PanelSheetComponents = PlayerSheets & {
	TrackActionsSheet: TrackActionsSheetComponent;
};

export type PanelTrackSource = SoundCloudTrack | Track | QueueTrack;

export type PanelUpNext = {
	items: QueueItem[];
	total: number;
	source: PanelTrackSource | null;
};

export type PanelArtwork = {
	artworkUrl: string | null;
	gradient: readonly [string, string];
};

export type PanelNavigation = {
	onClose: () => void;
	isQueueOpen: boolean;
	isDevicesOpen: boolean;
	onOpenQueue: () => void;
	onOpenDevices: () => void;
	onCloseSheet: () => void;
};

export type PanelOpenActions = {
	track: AddQueueItemBody;
	start: TrackActionsStart;
};

export type PanelTrackActions = {
	actions: PanelOpenActions | null;
	shareUrl: string | null;
	onAddToPlaylist: (anchor?: MenuAnchor) => void;
	onMoreActions: (anchor?: MenuAnchor) => void;
	onCloseActions: () => void;
};

export type NowPlayingPanelData = PanelArtwork &
	PanelNavigation &
	PanelTrackActions & {
		track: NowPlayingTrack | null;
		deviceLabel: string;
		isRemote: boolean;
		upNext: QueueItem[];
		upNextTotal: number;
		onPlayItem: (itemId: string) => void;
	};
