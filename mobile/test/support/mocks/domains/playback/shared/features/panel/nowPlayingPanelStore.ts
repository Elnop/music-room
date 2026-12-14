import { jest } from '@jest/globals';
import { createStore } from 'zustand';
import type * as Real from '@/domains/playback/shared/features/panel/nowPlayingPanelStore';

type NowPlayingPanelState = {
	isOpen: boolean;
	setOpen: (isOpen: boolean) => void;
	toggle: () => void;
};

export const nowPlayingPanelStore = createStore<NowPlayingPanelState>(() => ({
	isOpen: false,
	setOpen: jest.fn<NowPlayingPanelState['setOpen']>(),
	toggle: jest.fn<NowPlayingPanelState['toggle']>(),
})) satisfies typeof Real.nowPlayingPanelStore;
