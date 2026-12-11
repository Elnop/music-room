import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import { STALE } from '@/shared/features/query-cache/staleQueryConfig';
import { useSession } from '@/shared/features/backend/hooks/useSession';
import * as eventsApi from '@/domains/events/shared/features/events/lib/eventsApi';
import { fetchPlaylistChoices } from '@/domains/events/shared/features/events/lib/fetchPlaylistChoices';
import type { MusicEvent } from '@/domains/events/shared/features/event-types/eventTypes';

export function useEvents() {
	const signedIn = useSession((session) => session.isAuthenticated);
	return useQuery({
		queryKey: queryKeys.events.list(),
		queryFn: eventsApi.fetchEvents,
		enabled: signedIn,
		staleTime: STALE.short,
	});
}

export function useEvent(id: string) {
	const client = useQueryClient();
	return useQuery({
		queryKey: queryKeys.events.detail(id),
		queryFn: () => eventsApi.fetchEvent(id),
		placeholderData: () =>
			client.getQueryData<MusicEvent[]>(queryKeys.events.list())?.find((event) => event.id === id),
		staleTime: STALE.short,
		retry: false,
	});
}

export function usePlaylistChoices(enabled: boolean) {
	const userId = useSession((session) => session.user?.id);
	return useQuery({
		queryKey: queryKeys.events.playlistChoices(userId ?? ''),
		queryFn: () => fetchPlaylistChoices(userId ?? ''),
		enabled: enabled && userId !== undefined,
		staleTime: STALE.none,
	});
}
