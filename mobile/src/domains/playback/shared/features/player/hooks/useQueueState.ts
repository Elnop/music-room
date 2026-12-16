import { useStore } from 'zustand';
import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';
import type { QueueStoreState } from '@/domains/playback/shared/features/player/types/queueTypes';

export function useQueueState<T>(selector: (state: QueueStoreState) => T): T {
	return useStore(queueStore, selector);
}
