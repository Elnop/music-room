import { useStore } from 'zustand';
import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';
import type { ConnectState } from '@/domains/playback/shared/features/player/types/queueTypes';

export function useConnectState<T>(selector: (state: ConnectState) => T): T {
	return useStore(connectStore, selector);
}
