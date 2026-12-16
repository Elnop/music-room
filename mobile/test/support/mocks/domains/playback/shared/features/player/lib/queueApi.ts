import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/lib/queueApi';

export const queueApi = {
	getQueue: jest.fn<typeof Real.queueApi.getQueue>(),
	next: jest.fn<typeof Real.queueApi.next>(),
	previous: jest.fn<typeof Real.queueApi.previous>(),
	addItem: jest.fn<typeof Real.queueApi.addItem>(),
	moveItem: jest.fn<typeof Real.queueApi.moveItem>(),
	removeItem: jest.fn<typeof Real.queueApi.removeItem>(),
	playItem: jest.fn<typeof Real.queueApi.playItem>(),
	playPlaylist: jest.fn<typeof Real.queueApi.playPlaylist>(),
	transfer: jest.fn<typeof Real.queueApi.transfer>(),
} satisfies typeof Real.queueApi;
