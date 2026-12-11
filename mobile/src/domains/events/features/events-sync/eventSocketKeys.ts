import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import type {
	EventDeletedPayload,
	MusicEvent,
} from '@/domains/events/shared/features/event-types/eventTypes';

export const eventSocketKeys = {
	updatedDetail: (event: MusicEvent) => queryKeys.events.detail(event.id),
	deletedDetail: (payload: EventDeletedPayload) => queryKeys.events.detail(payload.eventId),
};
