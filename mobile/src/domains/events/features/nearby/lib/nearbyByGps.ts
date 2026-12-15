import { NEARBY_RADIUS_M } from '@/domains/events/features/nearby/configs/nearbyConfig';
import { isOngoing } from '@/domains/events/shared/features/event-dates/eventDates';
import { distanceMeters } from '@/domains/events/features/nearby/lib/geo';
import type { MusicEvent } from '@/domains/events/shared/features/events/eventTypes';
import type { Coordinates } from '@/domains/events/shared/features/location/locationTypes';

type NearbyEvent = {
	event: MusicEvent;
	distance: number;
};

export function nearbyByGps(
	events: MusicEvent[],
	position: Coordinates,
	now = Date.now(),
	radius = NEARBY_RADIUS_M,
): NearbyEvent[] {
	return events
		.filter((event) => isOngoing(event, now))
		.map((event) => ({ event, distance: distanceMeters(position, event) }))
		.filter((nearby) => nearby.distance <= radius)
		.toSorted((a, b) => a.distance - b.distance);
}
