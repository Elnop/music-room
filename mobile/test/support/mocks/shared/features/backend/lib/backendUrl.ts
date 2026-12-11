import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/lib/backendUrl';

export const getBackendUrl = jest.fn<typeof Real.getBackendUrl>();

export const loadBackendUrl = jest.fn<typeof Real.loadBackendUrl>();

export const setBackendUrl = jest.fn<typeof Real.setBackendUrl>();

export const resetBackendUrl = jest.fn<typeof Real.resetBackendUrl>();
