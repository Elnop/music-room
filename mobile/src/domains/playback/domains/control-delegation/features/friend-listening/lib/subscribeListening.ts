import type { Socket } from 'socket.io-client';
import {
	acquireListening,
	releaseListening,
} from '@/domains/playback/domains/control-delegation/shared/features/listening-rooms/listeningRooms';
import { listeningHandlers } from '@/domains/playback/domains/control-delegation/features/friend-listening/lib/listeningHandlers';
import type { SetListening } from '@/domains/playback/domains/control-delegation/features/friend-listening/friendListeningTypes';

export function subscribeListening(
	socket: Socket,
	targetUserId: string,
	setListening: SetListening,
): () => void {
	let subscribed = false;
	const subscribeTimer = setTimeout(() => {
		setListening((current) => ({ ...current, isLoading: true, error: null }));
		acquireListening(socket, targetUserId);
		subscribed = true;
	}, 200);
	const { handleStatus, handleError } = listeningHandlers(targetUserId, setListening);
	socket.on('listening:status', handleStatus);
	socket.on('listening:error', handleError);

	return () => {
		clearTimeout(subscribeTimer);
		socket.off('listening:status', handleStatus);
		socket.off('listening:error', handleError);
		if (subscribed) releaseListening(socket, targetUserId);
	};
}
