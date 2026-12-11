import { useStore } from 'zustand';
import { playerStore } from '@/features/playback/shared/features/player/stores/playerStore';
import type { PlayerState } from '@/features/playback/shared/features/player/types/playerStateTypes';

export function usePlayerState<T>(selector: (state: PlayerState) => T): T {
	return useStore(playerStore, selector);
}
