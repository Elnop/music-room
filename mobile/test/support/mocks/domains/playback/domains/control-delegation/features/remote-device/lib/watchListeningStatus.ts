import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/domains/control-delegation/features/remote-device/lib/watchListeningStatus';

export const watchListeningStatus = jest.fn<typeof Real.watchListeningStatus>();
