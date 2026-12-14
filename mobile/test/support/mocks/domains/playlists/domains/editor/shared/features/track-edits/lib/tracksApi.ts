import { jest } from '@jest/globals';
import type * as Real from '@/domains/playlists/domains/editor/shared/features/track-edits/lib/tracksApi';

export const addTrack = jest.fn<typeof Real.addTrack>();

export const removeTrack = jest.fn<typeof Real.removeTrack>();

export const moveTrack = jest.fn<typeof Real.moveTrack>();
