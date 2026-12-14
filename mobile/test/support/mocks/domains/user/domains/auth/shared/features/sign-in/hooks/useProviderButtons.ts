import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/shared/features/sign-in/hooks/useProviderButtons';

export const useProviderButtons = jest.fn<typeof Real.useProviderButtons>();
