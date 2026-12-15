import type { PlanState } from '@/shared/features/subscription/subscriptionTypes';
import type {
	PlaybackActions,
	PlaylistPlayback,
} from '@/shared/features/tracks/types/playbackActionsTypes';
import { useCoverActions } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/useCoverActions';
import { usePlaylistDetailScreen } from '@/domains/playlists/domains/editor/features/detail/hooks/usePlaylistDetailScreen';
import { usePlaylistTracks } from '@/domains/playlists/domains/editor/features/detail/hooks/usePlaylistTracks';
import { useOwnerActions } from '@/domains/playlists/domains/editor/features/detail/hooks/useOwnerActions';
import { usePlayPlaylist } from '@/domains/playlists/domains/editor/features/detail/hooks/usePlayPlaylist';
import { useCoverGradient } from '@/domains/playlists/domains/editor/features/detail/hooks/useCoverGradient';
import type { DetailNavigation } from '@/domains/playlists/domains/editor/features/detail/types/detailScreenTypes';
import type { DetailPage } from '@/domains/playlists/domains/editor/features/detail/types/detailPageTypes';

type DetailServices = {
	premium: Pick<PlanState, 'isPremium' | 'refetch'>;
	playback: PlaybackActions & PlaylistPlayback;
};

export function usePlaylistDetailPage(
	navigation: DetailNavigation,
	id: string,
	{ premium, playback }: DetailServices,
): DetailPage {
	const screen = usePlaylistDetailScreen(navigation, id);

	return {
		screen,
		tracks: usePlaylistTracks(id, screen.playlist, playback),
		owner: useOwnerActions(navigation, screen),
		play: usePlayPlaylist(id, playback),
		gradient: useCoverGradient(screen.playlist),
		cover: useCoverActions(navigation, id, premium),
	};
}
