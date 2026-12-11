import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import type { EventStackParamList } from '@/domains/events/shared/features/event-types/eventTypes';
import { useEventDetailScreen } from '@/domains/events/features/detail/hooks/useEventDetailScreen';
import { useBeaconBroadcast } from '@/domains/events/features/detail/hooks/useBeaconBroadcast';
import { EventDetailView } from '@/domains/events/features/detail/components/presenters/EventDetailView';

type EventDetailOrchestratorProps = NativeStackScreenProps<EventStackParamList, 'EventDetail'>;

export function EventDetailContainer({ navigation, route }: EventDetailOrchestratorProps) {
	const screen = useEventDetailScreen(navigation, route.params.id);
	const beacon = useBeaconBroadcast(screen.event);
	const bottomPadding = useBottomPadding();
	return <EventDetailView screen={screen} beacon={beacon} bottomPadding={bottomPadding} />;
}
