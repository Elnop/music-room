import { useStore } from 'zustand';
import type { ExtractState } from 'zustand';
import { volumeStore } from '@/domains/playback/shared/features/volume/volumeStore';

export function useVolumeState<T>(selector: (state: ExtractState<typeof volumeStore>) => T): T {
	return useStore(volumeStore, selector);
}
