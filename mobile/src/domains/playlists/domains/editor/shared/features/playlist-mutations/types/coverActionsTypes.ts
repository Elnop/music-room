import type { QueryClient } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppRoutes } from '@/shared/features/navigation-routes/routeTypes';

export type CoverNavigation = Pick<NativeStackNavigationProp<AppRoutes>, 'getParent'>;

export type CoverTask = {
	run: () => Promise<string | null>;
	done: string;
	fallback: string;
};

export type CoverContext = {
	client: QueryClient;
	playlistId: string;
	navigation: CoverNavigation;
	refetchPlan: () => void;
};

export type CoverActions = {
	isPremium: boolean;
	isUploading: boolean;
	change: () => void;
	remove: () => void;
};
