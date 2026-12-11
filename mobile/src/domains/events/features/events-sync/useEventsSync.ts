import { useSocketCache } from '@/shared/features/backend/hooks/useSocketCache';
import { EVENT_SOCKET_RULES } from '@/domains/events/features/events-sync/eventSocketConfig';

export function useEventsSync(): void {
	useSocketCache(EVENT_SOCKET_RULES);
}
