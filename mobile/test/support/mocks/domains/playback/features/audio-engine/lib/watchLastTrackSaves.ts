import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/lib/watchLastTrackSaves';

export const watchLastTrackSaves = jest.fn<typeof Real.watchLastTrackSaves>();
