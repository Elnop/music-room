import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/alerts/showAlert';

export const showAlert = jest.fn<typeof Real.showAlert>();
