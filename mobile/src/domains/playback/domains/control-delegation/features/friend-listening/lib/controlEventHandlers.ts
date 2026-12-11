import type { Dispatch, SetStateAction } from 'react';
import { logger } from '@/shared/features/logging/logger';
import type { ControlError } from '@/shared/features/control-error/controlErrorTypes';
import type { ControlEventHandlers } from '@/domains/playback/shared/features/control-delegation-types/controlDelegationTypes';

export function controlEventHandlers(
	targetUserId: string,
	reload: () => void,
	setControlError: Dispatch<SetStateAction<ControlError | null>>,
): ControlEventHandlers {
	return {
		handlePermissionChanged: (data) => {
			if (data.ownerId === targetUserId) reload();
		},
		handleControlError: (err) => {
			logger.error('[MusicControl] Control error:', err);
			setControlError({ code: err.code, message: err.message });
			if (err.code === 'NOT_AUTHORIZED') reload();
		},
	};
}
