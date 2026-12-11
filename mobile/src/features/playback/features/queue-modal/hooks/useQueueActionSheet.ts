import { useCallback, useState } from 'react';
import { toTrackInput } from '@/shared/features/tracks/lib/toTrackInput';
import { menuAnchorActions } from '@/shared/features/theme/menuAnchorStore';
import type { QueueItem } from '@/features/playback/shared/features/player/types/queueTypes';
import type { AddQueueItemBody } from '@/shared/features/playback/types/playbackTypes';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';

export function useQueueActionSheet() {
	const [track, setTrack] = useState<AddQueueItemBody | null>(null);

	const onShowActions = useCallback((item: QueueItem, anchor?: MenuAnchor) => {
		menuAnchorActions.record(anchor);
		setTrack(toTrackInput(item.track));
	}, []);

	const onClose = useCallback(() => {
		setTrack(null);
	}, []);

	return { track, onShowActions, onClose };
}
