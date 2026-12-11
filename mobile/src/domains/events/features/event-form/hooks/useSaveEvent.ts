import { logger } from '@/shared/features/logging/logger';
import { showError, showSuccess } from '@/shared/features/theme/lib/toast';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';
import {
	useCreateEvent,
	useUpdateEvent,
} from '@/domains/events/shared/features/events/hooks/useEventMutations';
import type { EventFormNavigation } from '@/domains/events/features/event-form/types/eventFormTypes';
import type { EventInput } from '@/domains/events/shared/features/event-types/eventTypes';

export function useSaveEvent(navigation: EventFormNavigation, eventId: string | undefined) {
	const create = useCreateEvent();
	const update = useUpdateEvent();

	return async function save(input: EventInput) {
		try {
			if (eventId !== undefined) {
				await update.mutateAsync({ id: eventId, changes: input });
				showSuccess('Événement modifié');
				navigation.goBack();
			} else {
				const event = await create.mutateAsync(input);
				navigation.replace('EventDetail', { id: event.id });
			}
		} catch (error) {
			logger.error('[EventForm] Save failed:', error);
			showError(apiErrorMessage(error, "Impossible d'enregistrer l'événement"));
		}
	};
}
