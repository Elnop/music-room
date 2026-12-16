import { jest } from '@jest/globals';
import type * as Real from '@/features/shell/hooks/useAlertState';

export const useAlertState = jest.fn<typeof Real.useAlertState>();
