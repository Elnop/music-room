import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/shared/features/auth-client/hooks/useProviderButtons';

export const useProviderButtons = jest.fn<typeof Real.useProviderButtons>();
