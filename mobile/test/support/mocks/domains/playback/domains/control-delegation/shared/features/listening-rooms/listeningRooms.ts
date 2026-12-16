import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/domains/control-delegation/shared/features/listening-rooms/listeningRooms';

export const acquireListening = jest.fn<typeof Real.acquireListening>();

export const releaseListening = jest.fn<typeof Real.releaseListening>();
