import { TEST_CACHE } from '@test-support/QueryConfig';
import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useChangePlan, usePlan } from '@/features/subscription/usePlan';
import { readCachedPlan, seedCachedPlan } from '@test-support/cachedPlan';
import { subscriptionApi } from '@test-support/mocks/features/subscription/subscriptionApi';
import { useSession } from '@test-support/mocks/shared/features/backend/hooks/useSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import type { Subscription } from '@/shared/features/subscription/subscriptionTypes';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/backend/hooks/useSession', () =>
	require('@test-support/mocks/shared/features/backend/hooks/useSession'),
);

jest.mock('@/features/subscription/subscriptionApi', () =>
	require('@test-support/mocks/features/subscription/subscriptionApi'),
);

const FREE: Subscription = { plan: 'free', premiumFeatures: ['playlist_cover'] };
const PREMIUM: Subscription = { ...FREE, plan: 'premium' };

let client: QueryClient;

function wrapper({ children }: { children: React.ReactNode }) {
	return React.createElement(QueryClientProvider, { client }, children);
}

function deferred<T>() {
	let resolve!: (value: T) => void;
	let reject!: (error: unknown) => void;
	const promise = new Promise<T>((res, rej) => {
		resolve = res;
		reject = rej;
	});
	return { promise, resolve, reject };
}

beforeEach(() => {
	jest.clearAllMocks();
	client = new QueryClient({
		defaultOptions: {
			queries: { retry: false, ...TEST_CACHE },
			mutations: { ...TEST_CACHE },
		},
	});
	jest
		.mocked(useSession)
		.mockImplementation(<T>(selector: (state: SessionView) => T) =>
			selector({ isAuthenticated: true } as SessionView),
		);
});

afterEach(() => client.clear());

describe('usePlan', () => {
	it('reads the plan from GET /api/subscription', async () => {
		jest.mocked(subscriptionApi.getSubscription).mockResolvedValueOnce(PREMIUM);
		const { result } = renderHook(() => usePlan(), { wrapper });

		await waitFor(() => expect(result.current.plan).toBe('premium'));
		expect(result.current.isPremium).toBe(true);
	});
});

describe('useChangePlan', () => {
	it('switches the cached plan at once, then keeps the server answer', async () => {
		seedCachedPlan(client, FREE);
		const request = deferred<Subscription>();
		jest.mocked(subscriptionApi.changePlan).mockReturnValueOnce(request.promise);
		const { result } = renderHook(() => useChangePlan(), { wrapper });

		act(() => result.current.mutate('premium'));
		await waitFor(() => expect(readCachedPlan(client)?.plan).toBe('premium'));

		await act(async () => request.resolve(PREMIUM));
		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(readCachedPlan(client)).toStrictEqual(PREMIUM);
	});

	it('puts the previous plan back when the request fails', async () => {
		seedCachedPlan(client, FREE);
		jest.mocked(subscriptionApi.changePlan).mockRejectedValueOnce(new Error('offline'));
		const { result } = renderHook(() => useChangePlan(), { wrapper });

		act(() => result.current.mutate('premium'));

		await waitFor(() => expect(result.current.isError).toBe(true));
		expect(readCachedPlan(client)).toStrictEqual(FREE);
	});
});
