import type { PlanState } from '@/shared/features/subscription/subscriptionTypes';
import { useCoverActions } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/useCoverActions';
import { confirmPlaylistDelete } from '@/domains/playlists/domains/editor/shared/features/delete-confirmation/confirmPlaylistDelete';
import { useCardMenuSelection } from '@/domains/playlists/domains/editor/features/card-menu/hooks/useCardMenuSelection';
import { useCardMenuDelete } from '@/domains/playlists/domains/editor/features/card-menu/hooks/useCardMenuDelete';
import type {
	CardMenuNavigation,
	PlaylistCardMenu,
} from '@/domains/playlists/domains/editor/features/card-menu/cardMenuTypes';

export function usePlaylistCardMenu(
	navigation: CardMenuNavigation,
	premium: Pick<PlanState, 'isPremium' | 'refetch'>,
): PlaylistCardMenu {
	const { playlist, ...selection } = useCardMenuSelection();
	const id = playlist?.id ?? '';
	const cover = useCoverActions(navigation, id, premium);
	const confirmDelete = useCardMenuDelete(id);

	return {
		...selection,
		sheet: playlist && {
			playlistName: playlist.name,
			hasCover: Boolean(playlist.coverUrl),
			coverLocked: !cover.isPremium,
			onEdit: () => navigation.navigate('CreatePlaylist', { playlistId: id }),
			onSharing: () => navigation.navigate('PlaylistSharing', { playlistId: id }),
			onDelete: () => confirmPlaylistDelete(playlist.name, () => void confirmDelete()),
			onChangeCover: cover.change,
			onRemoveCover: cover.remove,
		},
	};
}
