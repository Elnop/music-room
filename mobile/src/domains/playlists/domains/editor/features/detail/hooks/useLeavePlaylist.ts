import { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { forgetPlaylist } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/playlistCacheEdits';
import type { DetailNavigation } from '@/domains/playlists/domains/editor/features/detail/types/detailScreenTypes';

export function useLeavePlaylist(navigation: DetailNavigation, id: string) {
	const client = useQueryClient();
	const [gone, setGone] = useState(false);
	const leave = useCallback(() => {
		setGone(true);
		navigation.popToTop();
		forgetPlaylist(client, id);
	}, [navigation, client, id]);
	return { gone, leave };
}
