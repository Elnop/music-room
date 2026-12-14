import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/hooks/usePlayerProgress';

export const usePlayerProgress = jest.fn<typeof Real.usePlayerProgress>();
