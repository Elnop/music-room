import type { ReactNode } from 'react';
import { useFriendListening } from '@/domains/playback/domains/control-delegation/features/friend-listening/hooks/useFriendListening';
import type { FriendListeningResult } from '@/domains/playback/domains/control-delegation/shared/features/delegation/types/delegationTypes';

type FriendListeningContainerProps = {
	userId: string;
	children: (listening: FriendListeningResult) => ReactNode;
};

export function FriendListeningContainer({ userId, children }: FriendListeningContainerProps) {
	const listening = useFriendListening(userId);
	return <>{children(listening)}</>;
}
