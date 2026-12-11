import { useCallback, useState } from 'react';
import type { PlaybackActions } from '@/shared/features/playback/types/playbackActionsTypes';
import type { AddQueueItemBody } from '@/shared/features/playback/types/playbackTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import { toTrackInput } from '@/shared/features/tracks/lib/toTrackInput';
import { menuAnchorActions } from '@/shared/features/theme/menuAnchorStore';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';
import type { ResultActions } from '@/features/playlists/features/editor/features/search-tracks/searchTracksTypes';

export function useResultActions(playback: PlaybackActions): ResultActions {
	const [actionTrack, setActionTrack] = useState<AddQueueItemBody | null>(null);

	return {
		addToQueue: useCallback(
			(track: SoundCloudTrack) => {
				void playback.addToQueue(toTrackInput(track));
			},
			[playback],
		),
		actionTrack,
		showActions: useCallback((track: SoundCloudTrack, anchor?: MenuAnchor) => {
			menuAnchorActions.record(anchor);
			setActionTrack(toTrackInput(track));
		}, []),
		closeActions: () => setActionTrack(null),
	};
}
