import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/features/audio-engine/features/media-session/MediaSessionBridgeContainer';

export const MediaSessionBridgeContainer = jest.fn<typeof Real.MediaSessionBridgeContainer>();
