import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/hooks/usePlayerState';

export const usePlayerState = jest.fn<typeof Real.usePlayerState>();
