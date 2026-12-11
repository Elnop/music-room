import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { logger } from '@/shared/features/logging/logger';
import { showError, showSuccess } from '@/shared/features/theme/lib/toast';
import { useDeletePlaylist } from '@/features/playlists/features/editor/shared/features/playlist-mutations/hooks/usePlaylistMutations';
import { confirmPlaylistDelete } from '@/features/playlists/features/editor/shared/features/delete-confirmation/confirmPlaylistDelete';
import type { PlaylistDetailScreen } from '@/features/playlists/features/editor/features/detail/types/detailScreenTypes';

export function useDeleteFlow(screen: PlaylistDetailScreen): () => void {
	const deletePlaylist = useDeletePlaylist();

	async function confirmDelete() {
		screen.markDeleting(true);
		try {
			await deletePlaylist.mutateAsync(screen.id);
			showSuccess('Playlist supprimée');
			screen.leaveDeleted();
		} catch (error) {
			screen.markDeleting(false);
			logger.error('[PlaylistDetailScreen] Delete playlist failed:', error);
			showError(apiErrorMessage(error, 'Impossible de supprimer la playlist'));
		}
	}

	return () => confirmPlaylistDelete(screen.playlist?.name ?? '', () => void confirmDelete());
}
