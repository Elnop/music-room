import { useSocketCache } from '@/shared/features/backend/hooks/useSocketCache';
import { eventSocketRules } from '@/domains/events/features/events-sync/eventSocketRules';

export function useEventsSync(): void {
	useSocketCache(eventSocketRules());
}
