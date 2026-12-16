import { jest } from '@jest/globals';
import type * as Real from '@/features/subscription/subscriptionApi';

export const subscriptionApi = {
	getSubscription: jest.fn<typeof Real.subscriptionApi.getSubscription>(),
	changePlan: jest.fn<typeof Real.subscriptionApi.changePlan>(),
} satisfies typeof Real.subscriptionApi;
