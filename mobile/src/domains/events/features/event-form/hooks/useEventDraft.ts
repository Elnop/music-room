import { useState } from 'react';
import { useEventGenres } from '@/domains/events/features/event-form/hooks/useEventGenres';
import { useEventSchedule } from '@/domains/events/features/event-form/hooks/useEventSchedule';
import type { EventDraft } from '@/domains/events/features/event-form/types/eventFormTypes';
import type { MusicEvent } from '@/domains/events/shared/features/event-types/eventTypes';

export function useEventDraft(edited: MusicEvent | undefined): EventDraft {
	const genres = useEventGenres(edited?.genres ?? []);
	const schedule = useEventSchedule(edited);
	const [playlistId, setPlaylistId] = useState(edited?.playlist?.id ?? null);
	return { ...genres, ...schedule, playlistId, selectPlaylist: setPlaylistId };
}
