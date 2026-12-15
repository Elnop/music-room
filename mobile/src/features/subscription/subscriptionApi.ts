import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import type { Plan, Subscription } from '@/shared/features/subscription/subscriptionTypes';

export const subscriptionApi = {
	getSubscription: () => apiRequest<Subscription>('/api/subscription'),

	changePlan: (plan: Plan) =>
		apiRequest<Subscription>('/api/subscription', {
			method: 'PUT',
			body: JSON.stringify({ plan }),
		}),
};
