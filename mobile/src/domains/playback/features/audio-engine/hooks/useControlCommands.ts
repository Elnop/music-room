import { useEffect } from 'react';
import { useSocketState } from '@/shared/features/backend/hooks/useSocketState';
import { handleControlCommand } from '@/domains/playback/features/audio-engine/lib/handleControlCommand';

export function useControlCommands() {
	const socket = useSocketState((state) => state.socket);
	const isConnected = useSocketState((state) => state.isConnected);

	useEffect(() => {
		if (!socket || !isConnected) return;
		socket.on('control:command', handleControlCommand);
		return () => {
			socket.off('control:command', handleControlCommand);
		};
	}, [socket, isConnected]);
}
