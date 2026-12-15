import { useEffect, useState } from 'react';
import { useSocketState } from '@/shared/features/backend/hooks/useSocketState';
import { subscribeListening } from '@/domains/playback/domains/control-delegation/features/friend-listening/lib/subscribeListening';
import type { ListeningState } from '@/domains/playback/domains/control-delegation/features/friend-listening/friendListeningTypes';

export function useListeningStatuses(targetUserId: string | null, canControl: boolean) {
	const socket = useSocketState((state) => state.socket);
	const isConnected = useSocketState((state) => state.isConnected);
	const [listening, setListening] = useState<ListeningState>({
		statuses: [],
		isLoading: false,
		error: null,
	});

	useEffect(() => {
		if (!socket || !isConnected || !targetUserId || !canControl) return;
		return subscribeListening(socket, targetUserId, setListening);
	}, [socket, isConnected, targetUserId, canControl]);

	return listening;
}
