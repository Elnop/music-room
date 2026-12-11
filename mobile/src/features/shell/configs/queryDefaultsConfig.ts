import type { DefaultOptions } from '@tanstack/react-query';
import { STALE } from '@/shared/features/query-cache/staleQueryConfig';
import { shouldRetry } from '@/features/shell/lib/shouldRetry';

export const QUERY_DEFAULTS: DefaultOptions = {
	queries: { staleTime: STALE.short, retry: shouldRetry },
	mutations: { retry: false },
};
