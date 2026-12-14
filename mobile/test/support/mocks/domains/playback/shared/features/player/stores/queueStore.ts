import { jest } from '@jest/globals';
import { createStore } from 'zustand';
import type * as Real from '@/domains/playback/shared/features/player/stores/queueStore';
import type { QueueStoreState } from '@/domains/playback/shared/features/player/types/queueTypes';

export const queueStore = createStore<QueueStoreState>(() => ({
	queues: {},
	loaded: false,
	load: jest.fn<QueueStoreState['load']>(),
	applyState: jest.fn<QueueStoreState['applyState']>(),
	setCurrentItem: jest.fn<QueueStoreState['setCurrentItem']>(),
	forget: jest.fn<QueueStoreState['forget']>(),
	reset: jest.fn<QueueStoreState['reset']>(),
	next: jest.fn<QueueStoreState['next']>(),
	previous: jest.fn<QueueStoreState['previous']>(),
	addItem: jest.fn<QueueStoreState['addItem']>(),
	playNext: jest.fn<QueueStoreState['playNext']>(),
	playItem: jest.fn<QueueStoreState['playItem']>(),
	removeItem: jest.fn<QueueStoreState['removeItem']>(),
	moveItem: jest.fn<QueueStoreState['moveItem']>(),
	playPlaylist: jest.fn<QueueStoreState['playPlaylist']>(),
	playListTrack: jest.fn<QueueStoreState['playListTrack']>(),
})) satisfies typeof Real.queueStore;
