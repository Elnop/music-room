import { apiRequest } from '@test-support/mocks/shared/features/backend/lib/apiRequest';
import { subscriptionApi } from '@/features/subscription/subscriptionApi';

jest.mock('@/shared/features/backend/lib/apiRequest', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiRequest'),
);

describe('subscriptionApi', () => {
	beforeEach(() => jest.clearAllMocks());

	it('getSubscription calls GET /api/subscription', async () => {
		jest.mocked(apiRequest).mockResolvedValueOnce({ plan: 'free', premiumFeatures: [] });
		await subscriptionApi.getSubscription();
		expect(apiRequest).toHaveBeenCalledWith('/api/subscription');
	});

	it('changePlan calls PUT /api/subscription with the plan', async () => {
		jest.mocked(apiRequest).mockResolvedValueOnce({ plan: 'premium', premiumFeatures: [] });
		await subscriptionApi.changePlan('premium');
		expect(apiRequest).toHaveBeenCalledWith('/api/subscription', {
			method: 'PUT',
			body: JSON.stringify({ plan: 'premium' }),
		});
	});
});
