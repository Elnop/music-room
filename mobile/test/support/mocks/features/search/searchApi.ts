import { jest } from '@jest/globals';
import type * as Real from '@/features/search/searchApi';

export const searchApi = {
	search: jest.fn<typeof Real.searchApi.search>(),
	searchTracks: jest.fn<typeof Real.searchApi.searchTracks>(),
} satisfies typeof Real.searchApi;
