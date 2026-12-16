import type { z } from 'zod';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CappedField } from '@/shared/features/theme/types/cappedFieldTypes';
import type { MusicGenre } from '@/shared/features/genres/genresTypes';
import type { eventFormSchema } from '@/domains/events/features/event-form/eventFormSchemas';
import type { PlaylistChoice } from '@/domains/events/shared/features/events/eventTypes';
import type { Coordinates } from '@/domains/events/shared/features/location/locationTypes';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

export type EventFormInput = z.infer<typeof eventFormSchema>;

export type EventFormNavigation = NativeStackNavigationProp<AppRoutes, 'EventForm'>;

export type Located = Coordinates & {
	address: string;
};

export type EventPlace = {
	isLocating: boolean;
	locateHere: () => void;
	resolve: (address: string) => Promise<Coordinates | null>;
};

export type EventGenres = {
	genres: MusicGenre[];
	toggleGenre: (genre: MusicGenre) => void;
	genresError?: string | undefined;
	requireGenres: () => boolean;
};

export type EventSchedule = {
	startsAt: Date;
	endsAt: Date;
	pickStart: () => void;
	pickEnd: () => void;
};

export type EventDraft = EventGenres &
	EventSchedule & {
		playlistId: string | null;
		selectPlaylist: (id: string | null) => void;
	};

export type EventFormFields = {
	name: CappedField;
	description: CappedField;
	address: CappedField;
	accessInfo: CappedField;
};

export type EventForm = EventFormFields &
	EventDraft & {
		isEditing: boolean;
		place: EventPlace;
		playlists: PlaylistChoice[];
		submit: () => void;
		isSubmitting: boolean;
	};

export type EventFormParams = { eventId?: string } | undefined;
