import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/lib/positionReader';

export const setPositionReader = jest.fn<typeof Real.setPositionReader>();

export const readPositionMs = jest.fn<typeof Real.readPositionMs>();
