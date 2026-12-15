import { useQueryClient } from '@tanstack/react-query';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { logger } from '@/shared/features/logging/logger';
import { afterRankForDrop } from '@/domains/playlists/domains/editor/features/detail/lib/afterRankForDrop';
import { showError } from '@/shared/features/theme/lib/toast';
import { useMoveTrack } from '@/domains/playlists/domains/editor/shared/features/track-edits/useTrackEdits';
import { isOnScreen } from '@/domains/playlists/shared/features/playlist/lib/playlistCache';
import { isMoveConflict } from '@/domains/playlists/domains/editor/shared/features/track-edits/lib/trackMoves';
import { CONFLICT_MESSAGE } from '@/domains/playlists/domains/editor/shared/features/track-edits/moveConflictConfig';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';

export function useTrackReorder(
	id: string,
	playlist: PlaylistWithTracks | undefined,
): (from: number, to: number) => Promise<void> {
	const client = useQueryClient();
	const moveTrack = useMoveTrack();

	return async function reorder(from: number, to: number) {
		const tracks = playlist?.tracks ?? [];
		const afterRank = afterRankForDrop(tracks, from, to);
		if (afterRank === undefined) return;
		try {
			await moveTrack.mutateAsync({ playlistId: id, trackId: tracks[from].id, afterRank });
		} catch (error) {
			if (!isMoveConflict(error)) {
				logger.error('[PlaylistDetailScreen] Move track failed:', error);
				showError(apiErrorMessage(error, 'Impossible de déplacer le titre'));
			} else if (isOnScreen(client, id)) {
				showError(CONFLICT_MESSAGE);
			}
			throw error;
		}
	};
}
