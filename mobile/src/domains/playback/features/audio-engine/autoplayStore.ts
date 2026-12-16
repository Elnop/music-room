import { createStore } from 'zustand';
import type { AutoplayState } from '@/domains/playback/shared/features/player/types/playerTypes';

export const autoplayStore = createStore<AutoplayState>((set) => ({
	blocked: false,
	setBlocked: (blocked) => set({ blocked }),
}));
