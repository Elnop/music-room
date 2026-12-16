import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useResetSubmission';

export const useResetSubmission = jest.fn<typeof Real.useResetSubmission>();
