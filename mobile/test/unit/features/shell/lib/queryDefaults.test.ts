import { STALE } from '@/shared/features/query-cache/staleQueryConfig';
import { QueryClient } from '@tanstack/react-query';
import { queryDefaults } from '@/features/shell/lib/queryDefaults';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/shared/features/backend/deviceService', () => ({ getAppVersion: () => '1.0.0' }));

describe('queryDefaults', () => {
	it('orders the cache profiles from never fresh to long-lived', () => {
		expect(STALE.none).toBe(0);
		expect(STALE.short).toBeGreaterThan(STALE.none);
		expect(STALE.long).toBeGreaterThan(STALE.short);
	});

	it('uses the short profile and the retry policy by default, never retrying mutations', () => {
		const client = new QueryClient({ defaultOptions: queryDefaults() });
		const defaults = client.getDefaultOptions();

		expect(defaults.queries?.staleTime).toBe(STALE.short);
		const retry = defaults.queries?.retry as (failureCount: number, error: unknown) => boolean;
		expect(retry(0, new Error('boom'))).toBe(true);
		expect(retry(2, new Error('boom'))).toBe(false);
		expect(defaults.mutations?.retry).toBe(false);
	});
});
