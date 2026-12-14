import { jest } from '@jest/globals';
import { createStore } from 'zustand';
import type * as Real from '@/shared/features/backend/socketStore';
import type { SocketState } from '@/shared/features/backend/types/socketTypes';

export const socketStore = createStore<SocketState>(() => ({
	socket: null,
	isConnected: false,
	status: 'idle',
	connect: jest.fn<SocketState['connect']>(),
	disconnect: jest.fn<SocketState['disconnect']>(),
	retry: jest.fn<SocketState['retry']>(),
})) satisfies typeof Real.socketStore;
