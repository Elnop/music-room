import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/handleControlCommand';

export const handleControlCommand = jest.fn<typeof Real.handleControlCommand>();
