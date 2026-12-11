import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/lib/sessionEnd';

export const onSessionEnd = jest.fn<typeof Real.onSessionEnd>();

export const notifySessionEnd = jest.fn<typeof Real.notifySessionEnd>();
