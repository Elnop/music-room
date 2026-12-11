import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/lib/apiClient';

export const sendApiRequest = jest.fn<typeof Real.sendApiRequest>();

export const readLocalBlob = jest.fn<typeof Real.readLocalBlob>();
