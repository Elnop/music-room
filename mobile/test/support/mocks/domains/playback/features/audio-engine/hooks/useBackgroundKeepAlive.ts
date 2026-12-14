import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/hooks/useBackgroundKeepAlive';

export const useBackgroundKeepAlive = jest.fn<typeof Real.useBackgroundKeepAlive>();
