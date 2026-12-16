import { jest } from '@jest/globals';
import type * as Real from '@/domains/events/features/detail/lib/beaconAdvertiser';

export const startEventBeacon = jest.fn<typeof Real.startEventBeacon>();

export const stopEventBeacon = jest.fn<typeof Real.stopEventBeacon>();
