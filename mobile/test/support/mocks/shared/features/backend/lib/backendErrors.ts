import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/lib/backendErrors';

export const onBackendError = jest.fn<typeof Real.onBackendError>();

export const reportBackendError = jest.fn<typeof Real.reportBackendError>();
