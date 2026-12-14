import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/hooks/useActiveQueue';

export const useActiveQueue = jest.fn<typeof Real.useActiveQueue>();
