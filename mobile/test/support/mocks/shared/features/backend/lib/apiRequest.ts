import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/lib/apiRequest';

export const apiRequest = jest.fn<typeof Real.apiRequest>();
