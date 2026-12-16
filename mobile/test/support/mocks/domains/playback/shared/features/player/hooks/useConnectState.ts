import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/hooks/useConnectState';

export const useConnectState = jest.fn<typeof Real.useConnectState>();
