import { useStore } from 'zustand';
import type { ExtractState } from 'zustand';
import { nowPlayingPanelStore } from '@/domains/playback/shared/features/panel/nowPlayingPanelStore';

export function useNowPlayingPanelState<T>(
	selector: (state: ExtractState<typeof nowPlayingPanelStore>) => T,
): T {
	return useStore(nowPlayingPanelStore, selector);
}
