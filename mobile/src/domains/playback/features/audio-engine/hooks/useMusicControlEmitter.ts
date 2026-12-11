import { useEffect } from 'react';
import { useSocketState } from '@/shared/features/backend/hooks/useSocketState';
import { useSession } from '@/shared/features/backend/hooks/useSession';
import { watchListeningStatus } from '@/domains/playback/features/audio-engine/lib/watchListeningStatus';
import { useControlCommands } from '@/domains/playback/features/audio-engine/hooks/useControlCommands';
import { useDeviceInfo } from '@/domains/playback/features/audio-engine/hooks/useDeviceInfo';

export function useMusicControlEmitter() {
	const deviceInfo = useDeviceInfo();
	const socket = useSocketState((state) => state.socket);
	const isConnected = useSocketState((state) => state.isConnected);
	const user = useSession((state) => state.user);

	useEffect(() => {
		if (!socket || !isConnected || !user || !deviceInfo) return;
		return watchListeningStatus(socket);
	}, [socket, isConnected, user, deviceInfo]);

	useControlCommands();
}
