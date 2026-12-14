import { jest } from '@jest/globals';
import { createStore } from 'zustand';
import type * as Real from '@/domains/playback/shared/features/volume/volumeStore';

type VolumeState = {
	volume: number;
	muted: boolean;
	setVolume: (volume: number) => void;
	toggleMute: () => void;
};

export const volumeStore = createStore<VolumeState>(() => ({
	volume: 1,
	muted: false,
	setVolume: jest.fn<VolumeState['setVolume']>(),
	toggleMute: jest.fn<VolumeState['toggleMute']>(),
})) satisfies typeof Real.volumeStore;
