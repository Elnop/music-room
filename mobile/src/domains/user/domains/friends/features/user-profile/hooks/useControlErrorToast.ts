import { useEffect } from 'react';
import { controlErrorMessage } from '@/shared/features/control-error/controlErrorMessage';
import type { ControlError } from '@/shared/features/control-error/controlErrorTypes';
import { showError } from '@/shared/features/theme/lib/toast';

export function useControlErrorToast(controlError: ControlError | null | undefined) {
	useEffect(() => {
		if (controlError) {
			showError(controlErrorMessage(controlError));
		}
	}, [controlError]);
}
