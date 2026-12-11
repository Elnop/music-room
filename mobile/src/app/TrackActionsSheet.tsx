import { TrackActionsSheetContainer } from '@/domains/playlists/domains/editor/features/track-actions/components/TrackActionsSheetContainer';
import { playbackActions } from '@/features/playback/lib/playbackActions';
import type { TrackActionsSheetProps } from '@/shared/features/playback/types/trackActionsSheetTypes';

export function TrackActionsSheet(props: TrackActionsSheetProps) {
	return <TrackActionsSheetContainer {...props} playback={playbackActions} />;
}
