import { PlaylistActionsSheet } from '@/domains/playlists/domains/editor/shared/features/action-sheet/components/PlaylistActionsSheet';
import { PlaylistDetailView } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistDetailView';
import { DetailHeader } from '@/domains/playlists/domains/editor/features/detail/components/presenters/DetailHeader';
import { ownerMenu } from '@/domains/playlists/domains/editor/features/detail/lib/ownerMenu';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import type { TrackActionsSheetComponent } from '@/shared/features/playback/types/trackActionsSheetTypes';
import type { DetailPage } from '@/domains/playlists/domains/editor/features/detail/types/detailPageTypes';

type PlaylistDetailBodyProps = {
	page: DetailPage;
	playlist: PlaylistWithTracks;
	TrackActionsSheet: TrackActionsSheetComponent;
	onAddTrack: () => void;
};

export function PlaylistDetailBody({
	page,
	playlist,
	TrackActionsSheet,
	onAddTrack,
}: PlaylistDetailBodyProps) {
	return (
		<>
			<PlaylistDetailView
				page={page}
				playlist={playlist}
				header={<DetailHeader page={page} playlist={playlist} onAddTrack={onAddTrack} />}
			/>
			<TrackActionsSheet track={page.tracks.actionTrack} onClose={page.tracks.closeActions} />
			{page.owner.isOwner && (
				<PlaylistActionsSheet
					visible={page.owner.sheetVisible}
					anchor={page.owner.sheetAnchor}
					onClose={page.owner.closeSheet}
					menu={ownerMenu(playlist, page)}
				/>
			)}
		</>
	);
}
