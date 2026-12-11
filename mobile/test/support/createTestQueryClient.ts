import { QueryClient } from '@tanstack/react-query';
import { STALE } from '@/shared/features/query-cache/staleQueryConfig';

export function createTestQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: { staleTime: STALE.short, retry: false },
			mutations: { retry: false },
		},
	});
}
