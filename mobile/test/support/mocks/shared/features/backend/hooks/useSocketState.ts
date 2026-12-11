import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/hooks/useSocketState';

export const useSocketState = jest.fn<typeof Real.useSocketState>();
