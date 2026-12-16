import { useStore } from 'zustand';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import type { PlayerState } from '@/domains/playback/shared/features/player/types/playerStateTypes';

export function usePlayerState<T>(selector: (state: PlayerState) => T): T {
	return useStore(playerStore, selector);
}
