import type { ComponentProps } from 'react';
import { UserProfileContainer } from '@/domains/user/domains/friends/features/user-profile/components/UserProfileContainer';
import { FriendListeningContainer } from '@/domains/playback/domains/control-delegation/features/friend-listening/FriendListeningContainer';
import { profileListening } from '@/app/profileListening';

type UserProfileScreenProps = Required<
	Pick<ComponentProps<typeof UserProfileContainer>, 'navigation' | 'route'>
>;

export function UserProfileScreen(props: UserProfileScreenProps) {
	return (
		<FriendListeningContainer userId={props.route.params.userId}>
			{(friend) => <UserProfileContainer {...props} listening={profileListening(friend)} />}
		</FriendListeningContainer>
	);
}
