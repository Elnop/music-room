import { apiRequest } from '@/shared/features/backend/lib/apiRequest';
import type { GeocodedPlace } from '@/domains/events/shared/features/location/locationTypes';

export async function geocode(address: string): Promise<GeocodedPlace | null> {
	const data = await apiRequest<{ location: GeocodedPlace | null }>(
		`/api/events/geocode?q=${encodeURIComponent(address)}`,
	);
	return data.location;
}
