import { QueryClient } from '@tanstack/react-query';
import { QUERY_DEFAULTS } from '@/features/shell/configs/queryDefaultsConfig';

export function createTestQueryClient() {
	return new QueryClient({ defaultOptions: QUERY_DEFAULTS });
}
