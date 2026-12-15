import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { useSearchTracks } from '@/domains/playlists/domains/editor/features/search-tracks/hooks/useSearchTracks';
import { SearchTracksView } from '@/domains/playlists/domains/editor/features/search-tracks/components/presenters/SearchTracksView';
import type { TrackActionsSheetComponent } from '@/shared/features/tracks/types/trackActionsSheetTypes';
import type { PlaybackActions } from '@/shared/features/tracks/types/playbackActionsTypes';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type SearchTracksOrchestratorProps = NativeStackScreenProps<AppRoutes, 'SearchTracks'> & {
	TrackActionsSheet: TrackActionsSheetComponent;
	playback: PlaybackActions;
};

export function SearchTracksContainer({
	route,
	TrackActionsSheet,
	playback,
}: SearchTracksOrchestratorProps) {
	const screen = useSearchTracks(route.params.playlistId, playback);
	const bottomPadding = useBottomPadding();

	return (
		<>
			<SearchTracksView screen={screen} bottomPadding={bottomPadding} />
			<TrackActionsSheet track={screen.actionTrack} onClose={screen.closeActions} />
		</>
	);
}
