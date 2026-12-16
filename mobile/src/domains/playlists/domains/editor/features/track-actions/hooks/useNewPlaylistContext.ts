import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { useCreatePlaylist } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/usePlaylistMutations';
import { useAddTrack } from '@/domains/playlists/domains/editor/shared/features/track-edits/useTrackEdits';
import type {
	DraftState,
	NewPlaylistContext,
} from '@/domains/playlists/domains/editor/features/track-actions/trackActionsTypes';

export function useNewPlaylistContext(draft: DraftState, onClose: () => void): NewPlaylistContext {
	const client = useQueryClient();
	const create = useCreatePlaylist();
	const addTrack = useAddTrack();

	return {
		draft,
		create: create.mutateAsync,
		addTrack: addTrack.mutateAsync,
		onClose,
		refreshList: () => void client.invalidateQueries({ queryKey: queryKeys.playlists.list() }),
	};
}
