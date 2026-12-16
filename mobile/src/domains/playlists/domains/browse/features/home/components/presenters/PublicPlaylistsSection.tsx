import { SectionHeader } from '@/shared/features/theme/components/SectionHeader';
import type { Playlist } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import type { HomeScreen } from '@/domains/playlists/domains/browse/features/home/homeTypes';
import { PublicPlaylistsBody } from '@/domains/playlists/domains/browse/features/home/components/presenters/PublicPlaylistsBody';
import GlobeSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/globe-solid.svg';

type PublicPlaylistsSectionProps = {
	screen: HomeScreen;
	onPlaylistActions?: ((playlist: Playlist) => (() => void) | undefined) | undefined;
};

export function PublicPlaylistsSection({ screen, onPlaylistActions }: PublicPlaylistsSectionProps) {
	return (
		<>
			<SectionHeader
				icon={GlobeSolid}
				title="Playlists publiques"
				count={screen.publicPlaylists.length}
				open={screen.publicOpen}
				onToggle={screen.togglePublic}
			/>
			{screen.publicOpen && (
				<PublicPlaylistsBody screen={screen} onPlaylistActions={onPlaylistActions} />
			)}
		</>
	);
}
