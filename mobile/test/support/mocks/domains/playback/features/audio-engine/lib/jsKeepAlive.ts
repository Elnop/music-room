import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/jsKeepAlive';

export const registerJsKeepAliveTask = jest.fn<typeof Real.registerJsKeepAliveTask>();

export const jsKeepAlive = {
	start: jest.fn<typeof Real.jsKeepAlive.start>(),
	stop: jest.fn<typeof Real.jsKeepAlive.stop>(),
} satisfies typeof Real.jsKeepAlive;
