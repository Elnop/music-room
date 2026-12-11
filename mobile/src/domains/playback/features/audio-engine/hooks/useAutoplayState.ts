import { useStore } from 'zustand';
import { autoplayStore } from '@/domains/playback/features/audio-engine/autoplayStore';
import type { AutoplayState } from '@/domains/playback/shared/features/player/types/playerTypes';

export function useAutoplayState<T>(selector: (state: AutoplayState) => T): T {
	return useStore(autoplayStore, selector);
}
