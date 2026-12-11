import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { eventSocketKeys } from '@/domains/events/features/events-sync/eventSocketKeys';
import { socketCacheRule } from '@/shared/features/backend/lib/socketCache';
import { removeEvent, upsertEvent } from '@/domains/events/shared/features/events/lib/eventCache';
import type {
	EventDeletedPayload,
	MusicEvent,
} from '@/domains/events/shared/features/event-types/eventTypes';

function listUpsert(event: 'event:created' | 'event:updated') {
	return socketCacheRule<MusicEvent, MusicEvent[]>({
		event,
		queryKey: queryKeys.events.list,
		update: (list, payload) => upsertEvent(list, payload),
	});
}

const EVENT_SOCKET_RULES = [
	listUpsert('event:created'),
	listUpsert('event:updated'),
	socketCacheRule<MusicEvent, MusicEvent>({
		event: 'event:updated',
		queryKey: eventSocketKeys.updatedDetail,
		update: (_current, payload) => payload,
	}),
	socketCacheRule<EventDeletedPayload, MusicEvent[]>({
		event: 'event:deleted',
		queryKey: queryKeys.events.list,
		update: (list, payload) => removeEvent(list, payload.eventId),
	}),
	socketCacheRule<EventDeletedPayload, MusicEvent>({
		event: 'event:deleted',
		queryKey: eventSocketKeys.deletedDetail,
	}),
] as const;

export function eventSocketRules() {
	return EVENT_SOCKET_RULES;
}
