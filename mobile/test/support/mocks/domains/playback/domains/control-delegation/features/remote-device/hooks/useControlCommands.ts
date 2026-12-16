import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/domains/control-delegation/features/remote-device/hooks/useControlCommands';

export const useControlCommands = jest.fn<typeof Real.useControlCommands>();
