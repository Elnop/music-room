import type { PlaylistWithTracks } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { CoverText } from '@/domains/playlists/domains/editor/features/detail/components/presenters/CoverText';

type PlaylistWideTitleProps = {
	playlist: PlaylistWithTracks;
	titleColor: string;
};

export function PlaylistWideTitle({ playlist, titleColor }: PlaylistWideTitleProps) {
	return (
		<>
			<CoverText variant="kind" color={titleColor}>
				{playlist.visibility === 'private' ? 'Playlist privée' : 'Playlist publique'}
			</CoverText>
			<CoverText variant="wideName" color={titleColor} numberOfLines={2}>
				{playlist.name}
			</CoverText>
		</>
	);
}
