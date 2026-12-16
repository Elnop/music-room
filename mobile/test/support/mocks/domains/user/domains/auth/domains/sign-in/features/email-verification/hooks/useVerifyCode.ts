import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useVerifyCode';

export const useVerifyCode = jest.fn<typeof Real.useVerifyCode>();
