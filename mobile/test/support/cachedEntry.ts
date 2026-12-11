import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';

export function seedCachedEntry(client: QueryClient, value: unknown) {
	client.setQueryData(queryKeys.playlists.friends(), value);
}

export function readCachedEntry(client: QueryClient) {
	return client.getQueryData(queryKeys.playlists.friends());
}
