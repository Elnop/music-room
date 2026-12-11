import { SnapCarousel } from '@/shared/features/theme/components/SnapCarousel';
import type { FriendPlaylists } from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { FriendPlaylistCard } from '@/domains/playlists/domains/browse/features/home/components/presenters/FriendPlaylistCard';
import { friendCards } from '@/domains/playlists/domains/browse/features/home/friendCards';
import { FRIEND_CARD_WIDTH } from '@/domains/playlists/domains/browse/features/home/friendCardConfig';

type FriendPlaylistCarouselProps = {
	friendsPlaylists: FriendPlaylists[];
	onPlaylistPress: (playlistId: string) => void;
};

export function FriendPlaylistCarousel({
	friendsPlaylists,
	onPlaylistPress,
}: FriendPlaylistCarouselProps) {
	return (
		<SnapCarousel itemWidth={FRIEND_CARD_WIDTH}>
			{friendCards(friendsPlaylists).map(({ friend, playlist }) => (
				<FriendPlaylistCard
					key={`${friend.id}-${playlist.id}`}
					friend={friend}
					playlist={playlist}
					onPress={() => onPlaylistPress(playlist.id)}
				/>
			))}
		</SnapCarousel>
	);
}
