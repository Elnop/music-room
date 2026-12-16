import { jest } from '@jest/globals';
import type * as Real from '@/domains/events/shared/features/location/lib/geocoder';

export const geocodeAddress = jest.fn<typeof Real.geocodeAddress>();

export const placeName = jest.fn<typeof Real.placeName>();
