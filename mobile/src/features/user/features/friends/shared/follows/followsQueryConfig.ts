import { STALE } from '@/shared/query-cache/staleQueryConfig';

export const ON_EVERY_VISIT = { staleTime: STALE.none, retry: false } as const;
