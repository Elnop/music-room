import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import type { Subscription } from '@/shared/features/subscription/subscriptionTypes';

export function seedCachedPlan(client: QueryClient, subscription: Subscription) {
	client.setQueryData(queryKeys.subscription.plan(), subscription);
}

export function readCachedPlan(client: QueryClient) {
	return client.getQueryData<Subscription>(queryKeys.subscription.plan());
}
