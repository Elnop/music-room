import { useStore } from 'zustand';
import type { ExtractState } from 'zustand';
import type * as Real from '@/features/shell/hooks/useAlertState';
import type { alertStore } from '@/shared/features/alerts/alertStore';
import { alertQueueState } from '@test-support/alertQueue';

export function useAlertState<T>(selector: (state: ExtractState<typeof alertStore>) => T): T {
	return useStore(alertQueueState(), selector);
}

useAlertState satisfies typeof Real.useAlertState;
