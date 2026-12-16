import { jest } from '@jest/globals';
import type * as Real from '@/domains/events/features/nearby/lib/beaconScanner';

export const watchBluetoothState = jest.fn<typeof Real.watchBluetoothState>();

export const scanEventBeacons = jest.fn<typeof Real.scanEventBeacons>();
