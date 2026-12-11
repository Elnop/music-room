import { subscriptionApi } from '@/features/subscription/subscriptionApi';

jest.mock('@/shared/features/backend/lib/apiRequest', () => ({ apiRequest: jest.fn() }));

const apiRequest = jest.requireMock<{ apiRequest: jest.Mock }>(
	'@/shared/features/backend/lib/apiRequest',
).apiRequest;

describe('subscriptionApi', () => {
	beforeEach(() => jest.clearAllMocks());

	it('getSubscription calls GET /api/subscription', async () => {
		apiRequest.mockResolvedValueOnce({ plan: 'free', premiumFeatures: [] });
		await subscriptionApi.getSubscription();
		expect(apiRequest).toHaveBeenCalledWith('/api/subscription');
	});

	it('changePlan calls PUT /api/subscription with the plan', async () => {
		apiRequest.mockResolvedValueOnce({ plan: 'premium', premiumFeatures: [] });
		await subscriptionApi.changePlan('premium');
		expect(apiRequest).toHaveBeenCalledWith('/api/subscription', {
			method: 'PUT',
			body: JSON.stringify({ plan: 'premium' }),
		});
	});
});
