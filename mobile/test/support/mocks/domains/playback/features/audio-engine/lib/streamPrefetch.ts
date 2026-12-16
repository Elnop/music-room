import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/streamPrefetch';

export const isStreamStale = jest.fn<typeof Real.isStreamStale>();

export const streamPrefetch = {
	peek: jest.fn<typeof Real.streamPrefetch.peek>(),
	set: jest.fn<typeof Real.streamPrefetch.set>(),
	take: jest.fn<typeof Real.streamPrefetch.take>(),
	clear: jest.fn<typeof Real.streamPrefetch.clear>(),
} satisfies typeof Real.streamPrefetch;
