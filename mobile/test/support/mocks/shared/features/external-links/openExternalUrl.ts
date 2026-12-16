import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/external-links/openExternalUrl';

export const openExternalUrl = jest.fn<typeof Real.openExternalUrl>();
