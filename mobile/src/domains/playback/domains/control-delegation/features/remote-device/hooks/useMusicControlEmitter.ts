import { useEffect } from 'react';
import { useSocketState } from '@/shared/features/backend/hooks/useSocketState';
import { useSession } from '@/shared/features/backend/hooks/useSession';
import { watchListeningStatus } from '@/domains/playback/domains/control-delegation/features/remote-device/lib/watchListeningStatus';
import { useControlCommands } from '@/domains/playback/domains/control-delegation/features/remote-device/hooks/useControlCommands';
import { useDeviceInfo } from '@/domains/playback/domains/control-delegation/features/remote-device/hooks/useDeviceInfo';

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
