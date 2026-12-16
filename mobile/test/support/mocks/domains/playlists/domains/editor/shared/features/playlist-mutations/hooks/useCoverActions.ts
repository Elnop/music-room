import { jest } from '@jest/globals';
import type * as Real from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/useCoverActions';

export const useCoverActions = jest.fn<typeof Real.useCoverActions>();
