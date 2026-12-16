import { jest } from '@jest/globals';
import { createStore } from 'zustand';
import { LOCAL_TARGET } from '@/domains/playback/shared/features/player/configs/playerConfig';
import type * as Real from '@/domains/playback/shared/features/player/stores/connectStore';
import type { ConnectState } from '@/domains/playback/shared/features/player/types/queueTypes';

export const connectStore = createStore<ConnectState>(() => ({
	target: LOCAL_TARGET,
	remoteStatus: null,
	controlPending: false,
	setRemote: jest.fn<ConnectState['setRemote']>(),
	setLocal: jest.fn<ConnectState['setLocal']>(),
	setRemoteStatus: jest.fn<ConnectState['setRemoteStatus']>(),
	setControlPending: jest.fn<ConnectState['setControlPending']>(),
})) satisfies typeof Real.connectStore;
