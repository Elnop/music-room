import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/hooks/useNewPassword';

export const useNewPassword = jest.fn<typeof Real.useNewPassword>();
