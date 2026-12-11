import { useCallback, useState } from 'react';
import { toTrackInput } from '@/shared/features/tracks/lib/toTrackInput';
import type { PlaybackActions } from '@/shared/features/playback/types/playbackActionsTypes';
import type { AddQueueItemBody } from '@/shared/features/playback/types/playbackTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import { menuAnchorActions } from '@/shared/features/theme/menuAnchorStore';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';
import { useSearchPlayback } from '@/features/search/hooks/useSearchPlayback';
import type { SearchTrackActions } from '@/features/search/searchTypes';

export function useSearchTrackActions(playback: PlaybackActions): SearchTrackActions {
	const playbackHandlers = useSearchPlayback(playback);
	const [actionTrack, setActionTrack] = useState<AddQueueItemBody | null>(null);

	const onShowActions = useCallback((track: SoundCloudTrack, anchor?: MenuAnchor) => {
		menuAnchorActions.record(anchor);
		setActionTrack(toTrackInput(track));
	}, []);

	const onClose = useCallback(() => {
		setActionTrack(null);
	}, []);

	return {
		trackHandlers: { ...playbackHandlers, onShowActions },
		actionSheet: { track: actionTrack, onClose },
	};
}
