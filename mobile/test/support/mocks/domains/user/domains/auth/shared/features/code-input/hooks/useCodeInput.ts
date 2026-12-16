import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/shared/features/code-input/hooks/useCodeInput';

export const useCodeInput = jest.fn<typeof Real.useCodeInput>();
