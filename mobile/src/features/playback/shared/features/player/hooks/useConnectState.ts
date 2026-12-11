import { useStore } from 'zustand';
import { connectStore } from '@/features/playback/shared/features/player/stores/connectStore';
import type { ConnectState } from '@/features/playback/shared/features/player/types/queueTypes';

export function useConnectState<T>(selector: (state: ConnectState) => T): T {
	return useStore(connectStore, selector);
}
