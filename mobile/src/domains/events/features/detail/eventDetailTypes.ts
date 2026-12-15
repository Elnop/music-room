import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MusicEvent } from '@/domains/events/shared/features/events/eventTypes';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

export type AdvertiseFailure = 'unsupported' | 'bluetooth-off' | 'permission-denied' | 'failed';

export type BeaconBroadcast = {
	available: boolean;
	active: boolean;
	starting: boolean;
	toggle: (on: boolean) => void;
};

export type EventDetailNavigation = NativeStackNavigationProp<AppRoutes, 'EventDetail'>;

export type EventDetailScreen = {
	event: MusicEvent | undefined;
	isLoading: boolean;
	failed: boolean;
	isOrganizer: boolean;
	isDeleting: boolean;
	openPlaylist: () => void;
	edit: () => void;
	remove: () => void;
};

export type EventDetailParams = { id: string };
