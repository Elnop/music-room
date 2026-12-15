import { geocode } from '@/domains/events/shared/features/location/lib/geocode';
import type { Coordinates } from '@/domains/events/shared/features/location/locationTypes';

type Point = Coordinates;

export async function geocodeAddress(address: string): Promise<Point | null> {
	const place = await geocode(address);
	return place ? { latitude: place.latitude, longitude: place.longitude } : null;
}

export async function placeName(_point: Point): Promise<string | null> {
	return null;
}
