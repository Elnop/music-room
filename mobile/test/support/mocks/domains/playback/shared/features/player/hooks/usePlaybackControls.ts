import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/hooks/usePlaybackControls';

export const usePlaybackControls = jest.fn<typeof Real.usePlaybackControls>();
