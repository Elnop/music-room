import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { useEventForm } from '@/domains/events/features/event-form/hooks/useEventForm';
import { EventFormView } from '@/domains/events/features/event-form/components/presenters/EventFormView';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

type EventFormOrchestratorProps = NativeStackScreenProps<AppRoutes, 'EventForm'>;

export function EventFormContainer({ navigation, route }: EventFormOrchestratorProps) {
	const form = useEventForm(navigation, route.params?.eventId);
	const bottomPadding = useBottomPadding();
	return <EventFormView form={form} bottomPadding={bottomPadding} />;
}
