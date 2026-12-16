import type { ComponentProps } from 'react';
import { TrackActionsSheetContainer } from '@/domains/playlists/domains/editor/features/track-actions/components/TrackActionsSheetContainer';
import { playbackActions } from '@/domains/playback/features/playlist-playback/playbackActions';

export function TrackActionsSheet(
	props: Omit<ComponentProps<typeof TrackActionsSheetContainer>, 'playback'>,
) {
	return <TrackActionsSheetContainer {...props} playback={playbackActions} />;
}
