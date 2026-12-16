import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/domains/sign-in/features/email-verification/hooks/useResendVerification';

export const useResendVerification = jest.fn<typeof Real.useResendVerification>();
