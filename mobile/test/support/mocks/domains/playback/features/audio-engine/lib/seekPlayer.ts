import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/seekPlayer';

export const playerPositionMs = jest.fn<typeof Real.playerPositionMs>();

export const seekPlayer = jest.fn<typeof Real.seekPlayer>();
