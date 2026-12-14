import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/panel/useNowPlayingPanelState';

export const useNowPlayingPanelState = jest.fn<typeof Real.useNowPlayingPanelState>();
