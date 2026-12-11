import type React from 'react';
import type { AddQueueItemBody } from '@/shared/features/playback/types/playbackTypes';

export type TrackActionsStart = 'actions' | 'playlists';

export type TrackActionsSheetProps = {
	track: AddQueueItemBody | null;
	onClose: () => void;
	start?: TrackActionsStart | undefined;
};

export type TrackActionsSheetComponent = React.ComponentType<TrackActionsSheetProps>;
