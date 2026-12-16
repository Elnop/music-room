import { PlaylistCardSkeleton } from '@/shared/features/theme/components/Skeleton';
import { FRIEND_CARD_WIDTH } from '@/domains/playlists/domains/browse/features/home/friendCardConfig';

export function FriendCardSkeleton() {
	return <PlaylistCardSkeleton width={FRIEND_CARD_WIDTH} />;
}
