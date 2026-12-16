import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { useEventDetailScreen } from '@/domains/events/features/detail/hooks/useEventDetailScreen';
import { useBeaconBroadcast } from '@/domains/events/features/detail/hooks/useBeaconBroadcast';
import { EventDetailView } from '@/domains/events/features/detail/components/presenters/EventDetailView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type EventDetailOrchestratorProps = NativeStackScreenProps<AppRoutes, 'EventDetail'>;

export function EventDetailContainer({ navigation, route }: EventDetailOrchestratorProps) {
	const screen = useEventDetailScreen(navigation, route.params.id);
	const beacon = useBeaconBroadcast(screen.event);
	const bottomPadding = useBottomPadding();
	return <EventDetailView screen={screen} beacon={beacon} bottomPadding={bottomPadding} />;
}
