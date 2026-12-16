import { jest } from '@jest/globals';
import type * as Real from '@/features/shell/lib/pendingLink';

export const keepPendingLink = jest.fn<typeof Real.keepPendingLink>();

export const takePendingLink = jest.fn<typeof Real.takePendingLink>();
