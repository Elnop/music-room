import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/fetchStreamUrl';

export const fetchStreamUrl = jest.fn<typeof Real.fetchStreamUrl>();
