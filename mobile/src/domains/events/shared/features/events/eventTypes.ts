import type { MusicGenre } from '@/shared/features/genres/genresTypes';
import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

export type EventPlaylist = {
	id: string;
	name: string;
	coverUrl?: string;
};

export type MusicEvent = {
	id: string;
	name: string;
	description?: string;
	address: string;
	latitude: number;
	longitude: number;
	accessInfo?: string;
	genres: MusicGenre[];
	startsAt: string;
	endsAt: string;
	beaconMinor: number;
	organizer: UserSummary;
	playlist: EventPlaylist | null;
	createdAt: string;
	updatedAt: string;
};

export type EventInput = {
	name: string;
	description: string | null;
	address: string;
	latitude: number;
	longitude: number;
	accessInfo: string | null;
	genres: MusicGenre[];
	startsAt: string;
	endsAt: string;
	playlistId: string | null;
};

export type PlaylistChoice = {
	id: string;
	name: string;
};

export type EventDeletedPayload = {
	eventId: string;
};
