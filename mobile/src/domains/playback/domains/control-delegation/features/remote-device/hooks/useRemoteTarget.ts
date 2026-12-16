import { useEffect } from 'react';
import { useSocketState } from '@/shared/features/backend/hooks/useSocketState';
import { useSession } from '@/shared/features/backend/hooks/useSession';
import { useConnectState } from '@/domains/playback/shared/features/player/hooks/useConnectState';
import { useRemoteQueue } from '@/domains/playback/domains/control-delegation/features/remote-device/hooks/useRemoteQueue';
import {
	bindControl,
	bindListening,
} from '@/domains/playback/domains/control-delegation/features/remote-device/lib/remoteListening';

export function useRemoteTarget(): void {
	const socket = useSocketState((state) => state.socket);
	const isConnected = useSocketState((state) => state.isConnected);
	const ownerId = useConnectState((state) =>
		state.target.kind === 'remote' ? state.target.ownerId : null,
	);
	const deviceId = useConnectState((state) =>
		state.target.kind === 'remote' ? state.target.deviceId : null,
	);
	useRemoteQueue(
		ownerId,
		useSession((state) => state?.user?.id ?? null),
	);

	useEffect(() => {
		if (!socket || !isConnected || !ownerId || !deviceId) return;
		const unbindListening = bindListening(socket, { ownerId, deviceId });
		const unbindControl = bindControl(socket, { ownerId, deviceId });
		return () => {
			unbindListening();
			unbindControl();
		};
	}, [socket, isConnected, ownerId, deviceId]);
}
