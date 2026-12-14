import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/hooks/usePlayer';

export const usePlayer = jest.fn<typeof Real.usePlayer>();
