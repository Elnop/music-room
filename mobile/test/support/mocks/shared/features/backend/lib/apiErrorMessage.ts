import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/lib/apiErrorMessage';

export const apiErrorMessage = jest.fn<typeof Real.apiErrorMessage>();
