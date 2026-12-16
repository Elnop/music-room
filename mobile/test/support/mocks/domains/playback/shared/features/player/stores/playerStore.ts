import { jest } from '@jest/globals';
import { createStore } from 'zustand';
import { initialPlayerState } from '@/domains/playback/shared/features/player/configs/playerStateConfig';
import type * as Real from '@/domains/playback/shared/features/player/stores/playerStore';
import type { PlayerState } from '@/domains/playback/shared/features/player/types/playerStateTypes';

export const playerStore = createStore<PlayerState>(() => ({
	...initialPlayerState,
	setStreamUrl: jest.fn<PlayerState['setStreamUrl']>(),
	setTrackUnavailableError: jest.fn<PlayerState['setTrackUnavailableError']>(),
	clearError: jest.fn<PlayerState['clearError']>(),
	setPlaybackReady: jest.fn<PlayerState['setPlaybackReady']>(),
	setPlaybackPlaying: jest.fn<PlayerState['setPlaybackPlaying']>(),
	playTrack: jest.fn<PlayerState['playTrack']>(),
	renewStream: jest.fn<PlayerState['renewStream']>(),
	restoreTrack: jest.fn<PlayerState['restoreTrack']>(),
	setRestoredPosition: jest.fn<PlayerState['setRestoredPosition']>(),
	play: jest.fn<PlayerState['play']>(),
	pause: jest.fn<PlayerState['pause']>(),
	pauseBySystem: jest.fn<PlayerState['pauseBySystem']>(),
	resume: jest.fn<PlayerState['resume']>(),
	stop: jest.fn<PlayerState['stop']>(),
	toggleModal: jest.fn<PlayerState['toggleModal']>(),
	setModalOpen: jest.fn<PlayerState['setModalOpen']>(),
	markSeek: jest.fn<PlayerState['markSeek']>(),
})) satisfies typeof Real.playerStore;
