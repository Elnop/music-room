import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PlaylistStackParamList } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { usePlaylistDetailPage } from '@/domains/playlists/domains/editor/features/detail/hooks/usePlaylistDetailPage';
import { useHeaderSheetButton } from '@/domains/playlists/domains/editor/features/detail/hooks/useHeaderSheetButton';
import { useDetailHeader } from '@/domains/playlists/domains/editor/features/detail/hooks/useDetailHeader';
import { PlaylistDetailBody } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistDetailBody';
import { DetailHeaderButton } from '@/domains/playlists/domains/editor/features/detail/components/presenters/DetailHeaderButton';
import { DetailFallback } from '@/domains/playlists/domains/editor/features/detail/components/presenters/DetailFallback';
import type { TrackActionsSheetComponent } from '@/shared/features/tracks/types/trackActionsSheetTypes';
import type {
	PlaybackActions,
	PlaylistPlayback,
} from '@/shared/features/tracks/types/playbackActionsTypes';
import type { HeaderSheetButton } from '@/domains/playlists/domains/editor/features/detail/types/detailPageTypes';
import type { PlanState } from '@/shared/features/subscription/subscriptionTypes';

type PlaylistDetailContainerProps = NativeStackScreenProps<
	PlaylistStackParamList,
	'PlaylistDetail'
> & {
	premium: Pick<PlanState, 'isPremium' | 'refetch'>;
	TrackActionsSheet: TrackActionsSheetComponent;
	playback: PlaybackActions & PlaylistPlayback;
};

function headerRightFor(button: HeaderSheetButton) {
	return () => <DetailHeaderButton {...button} />;
}

export function PlaylistDetailContainer({
	navigation,
	route,
	premium,
	TrackActionsSheet,
	playback,
}: PlaylistDetailContainerProps) {
	const page = usePlaylistDetailPage(navigation, route.params.id, { premium, playback });
	const { id, playlist } = page.screen;
	useDetailHeader(navigation, headerRightFor(useHeaderSheetButton(page.owner)));

	if (!playlist) return <DetailFallback screen={page.screen} />;
	return (
		<PlaylistDetailBody
			page={page}
			playlist={playlist}
			TrackActionsSheet={TrackActionsSheet}
			onAddTrack={() => navigation.navigate('SearchTracks', { playlistId: id })}
		/>
	);
}
