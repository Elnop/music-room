import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import * as eventsApi from '@/domains/events/shared/features/events/lib/eventsApi';
import { removeEvent, upsertEvent } from '@/domains/events/shared/features/events/lib/eventCache';
import type {
	EventInput,
	MusicEvent,
} from '@/domains/events/shared/features/event-types/eventTypes';

function storeEvent(client: QueryClient, event: MusicEvent): void {
	client.setQueryData(queryKeys.events.detail(event.id), event);
	client.setQueryData<MusicEvent[]>(queryKeys.events.list(), (list) =>
		list ? upsertEvent(list, event) : list,
	);
}

export function useCreateEvent() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (input: EventInput) => eventsApi.createEvent(input),
		onSuccess: (event) => storeEvent(client, event),
	});
}

type UpdateVariables = {
	id: string;
	changes: Partial<EventInput>;
};

export function useUpdateEvent() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: ({ id, changes }: UpdateVariables) => eventsApi.updateEvent(id, changes),
		onSuccess: (event) => storeEvent(client, event),
	});
}

export function useDeleteEvent() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => eventsApi.deleteEvent(id),
		onSuccess: (_result, id) => {
			client.removeQueries({ queryKey: queryKeys.events.detail(id) });
			client.setQueryData<MusicEvent[]>(queryKeys.events.list(), (list) =>
				list ? removeEvent(list, id) : list,
			);
		},
	});
}
