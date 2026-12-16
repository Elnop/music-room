import type { PlaylistActionsMenu } from '@/domains/playlists/domains/editor/shared/features/action-sheet/actionSheetTypes';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import type { DetailPage } from '@/domains/playlists/domains/editor/features/detail/types/detailPageTypes';

export function ownerMenu(
	playlist: PlaylistWithTracks,
	{ owner, cover }: Pick<DetailPage, 'owner' | 'cover'>,
): PlaylistActionsMenu {
	return {
		playlistName: playlist.name,
		hasCover: Boolean(playlist.coverUrl),
		coverLocked: !cover.isPremium,
		onEdit: owner.edit,
		onSharing: owner.sharing,
		onDelete: owner.remove,
		onChangeCover: cover.change,
		onRemoveCover: cover.remove,
	};
}
