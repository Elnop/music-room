import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useControlCommands';

export const useControlCommands = jest.fn<typeof Real.useControlCommands>();
