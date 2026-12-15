import { TEST_CACHE } from '@test-support/QueryConfig';
import { QueryClient } from '@tanstack/react-query';
import { STALE } from '@/shared/features/query-cache/staleQueryConfig';

export function createTestQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: { staleTime: STALE.short, retry: false, ...TEST_CACHE },
			mutations: { retry: false, ...TEST_CACHE },
		},
	});
}
