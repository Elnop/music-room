import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/theme/lib/toast';

export const showSuccess = jest.fn<typeof Real.showSuccess>();

export const showError = jest.fn<typeof Real.showError>();

export const showInfo = jest.fn<typeof Real.showInfo>();

export const showWarning = jest.fn<typeof Real.showWarning>();
