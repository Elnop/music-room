import { useBreakpoint } from '@/shared/features/theme/hooks/useBreakpoint';
import { PlaylistHeader } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistHeader';
import { PlaylistWideHeader } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlaylistWideHeader';
import { PlayPlaylistButton } from '@/domains/playlists/domains/editor/features/detail/components/presenters/PlayPlaylistButton';
import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import type { DetailPage } from '@/domains/playlists/domains/editor/features/detail/types/detailPageTypes';

type DetailHeaderProps = {
	page: Pick<DetailPage, 'tracks' | 'play' | 'gradient'>;
	playlist: PlaylistWithTracks;
	onAddTrack: () => void;
};

export function DetailHeader({ page, playlist, onAddTrack }: DetailHeaderProps) {
	const Header = useBreakpoint().isWide ? PlaylistWideHeader : PlaylistHeader;

	return (
		<Header
			playlist={playlist}
			titleColor={page.gradient.titleColor}
			canEdit={page.tracks.canEdit}
			onAddTrack={onAddTrack}
			playButton={<PlayPlaylistButton play={page.play} />}
		/>
	);
}
