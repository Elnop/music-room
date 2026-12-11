import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import type { EventStackParamList } from '@/domains/events/shared/features/event-types/eventTypes';
import { useEventForm } from '@/domains/events/features/event-form/hooks/useEventForm';
import { EventFormView } from '@/domains/events/features/event-form/components/presenters/EventFormView';

type EventFormOrchestratorProps = NativeStackScreenProps<EventStackParamList, 'EventForm'>;

export function EventFormContainer({ navigation, route }: EventFormOrchestratorProps) {
	const form = useEventForm(navigation, route.params?.eventId);
	const bottomPadding = useBottomPadding();
	return <EventFormView form={form} bottomPadding={bottomPadding} />;
}
