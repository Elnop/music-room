import { logger } from '@/shared/features/logging/logger';
import type { UserListeningStatus } from '@/domains/playback/shared/features/player/types/listeningTypes';
import type { SetListening } from '@/domains/playback/domains/control-delegation/features/friend-listening/friendListeningTypes';

export function listeningHandlers(targetUserId: string, setListening: SetListening) {
	return {
		handleStatus: (status: UserListeningStatus) => {
			if (status.ownerId !== targetUserId) return;
			setListening((current) => ({ ...current, statuses: status.devices, isLoading: false }));
		},
		handleError: (err: { message: string; code: string }) => {
			logger.error('[MusicControl] Error:', err);
			setListening((current) => ({ ...current, error: err.message, isLoading: false }));
		},
	};
}
