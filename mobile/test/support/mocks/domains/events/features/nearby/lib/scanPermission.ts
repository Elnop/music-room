import { jest } from '@jest/globals';
import type * as Real from '@/domains/events/features/nearby/lib/scanPermission';

export const requestScanPermission = jest.fn<typeof Real.requestScanPermission>();

export const hasScanPermission = jest.fn<typeof Real.hasScanPermission>();
