import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/lib/previousAction';

export const previousAction = jest.fn<typeof Real.previousAction>();
