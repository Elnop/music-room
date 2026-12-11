import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import { logger } from '@/shared/features/logging/logger';
import { showError } from '@/shared/features/theme/lib/toast';
import { useUpdatePlaylist } from '@/features/playlists/features/editor/shared/features/playlist-mutations/hooks/usePlaylistMutations';
import { refreshPlaylist } from '@/features/playlists/shared/features/playlist/lib/playlistCache';
import { settingFailureMessage } from '@/features/playlists/features/editor/features/sharing/lib/sharingTexts';
import type { PlaylistInput } from '@/features/playlists/features/editor/shared/features/playlist-mutations/types/playlistFormTypes';

export function useSharingUpdate(id: string) {
	const client = useQueryClient();
	const update = useUpdatePlaylist();
	const [isUpdating, setIsUpdating] = useState(false);

	async function apply(changes: Partial<PlaylistInput>, failure: string) {
		setIsUpdating(true);
		try {
			await update.mutateAsync({ id, changes });
			await refreshPlaylist(client, id);
		} catch (error) {
			logger.error(`[PlaylistSharing] ${failure}:`, error);
			showError(apiErrorMessage(error, settingFailureMessage(changes)));
		} finally {
			setIsUpdating(false);
		}
	}

	return { isUpdating, apply };
}
