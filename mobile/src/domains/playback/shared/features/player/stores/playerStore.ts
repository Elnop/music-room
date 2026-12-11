import { createStore } from 'zustand';
import { onSessionEnd } from '@/shared/features/backend/lib/sessionEnd';
import { initialPlayerState } from '@/domains/playback/shared/features/player/configs/playerStateConfig';
import { playerStreamActions } from '@/domains/playback/shared/features/player/lib/playerStreamActions';
import { playerTrackActions } from '@/domains/playback/shared/features/player/lib/playerTrackActions';
import { playerTransportActions } from '@/domains/playback/shared/features/player/lib/playerTransportActions';
import type { PlayerState } from '@/domains/playback/shared/features/player/types/playerStateTypes';

export const playerStore = createStore<PlayerState>((set, get) => ({
	...initialPlayerState,
	...playerStreamActions(set, get),
	...playerTrackActions(set, get),
	...playerTransportActions(set, get),
	toggleModal: () => set((state) => ({ isModalOpen: !state.isModalOpen })),
	setModalOpen: (isOpen) => set({ isModalOpen: isOpen }),
	markSeek: () => set((state) => ({ seekCount: state.seekCount + 1 })),
}));

onSessionEnd(() => {
	playerStore.getState().stop();
});
