import { jest } from '@jest/globals';
import { createStore } from 'zustand';
import type * as Real from '@/domains/playback/features/audio-engine/autoplayStore';
import type { AutoplayState } from '@/domains/playback/shared/features/player/types/playerTypes';

export const autoplayStore = createStore<AutoplayState>(() => ({
	blocked: false,
	setBlocked: jest.fn<AutoplayState['setBlocked']>(),
})) satisfies typeof Real.autoplayStore;
