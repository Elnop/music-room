import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/lastTrackStorage';

export const lastTrackStorage = {
	save: jest.fn<typeof Real.lastTrackStorage.save>(),
	load: jest.fn<typeof Real.lastTrackStorage.load>(),
	clear: jest.fn<typeof Real.lastTrackStorage.clear>(),
} satisfies typeof Real.lastTrackStorage;
