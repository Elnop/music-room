import { useNearbyEvents } from '@/domains/events/features/nearby/hooks/useNearbyEvents';
import { NearbyEventsSection } from '@/domains/events/features/nearby/components/presenters/NearbyEventsSection';

export function NearbyEventsContainer() {
	const nearby = useNearbyEvents();
	return <NearbyEventsSection nearby={nearby} />;
}
