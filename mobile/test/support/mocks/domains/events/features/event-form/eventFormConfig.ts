import type * as Real from '@/domains/events/features/event-form/eventFormConfig';

export const EVENT_LIMITS = {
	NAME_MAX: 100,
	TEXT_MAX: 500,
	ADDRESS_MAX: 200,
	GENRES_MAX: 5,
} as const satisfies typeof Real.EVENT_LIMITS;

export const GEOCODER_NEEDS_LOCATION_PERMISSION =
	false as boolean satisfies typeof Real.GEOCODER_NEEDS_LOCATION_PERMISSION;
