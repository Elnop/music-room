import type { PixelIconSource } from '@/shared/features/theme/types/pixelIconTypes';
import type { UserStats } from '@/domains/user/domains/profile/features/profile-screen/types/profileTypes';
import type { MusicGenre } from '@/shared/features/genres/genresTypes';

export type ProfileActions = {
	isLoggingOut: boolean;
	onEditProfile: () => void;
	onSettings: () => void;
	onMusicPreferences: () => void;
	onPrivacySettings: () => void;
	onLinkedAccounts: () => void;
	onMyDevices: () => void;
	onConfirmLogout: () => void;
};

export type ProfileContent = {
	stats?: UserStats | null | undefined;
	genres: MusicGenre[];
	buildLabel: string;
};

export type ProfileRefresh = {
	isRefreshing: boolean;
	onRefresh: () => void;
};

export type ProfileMenuEntry = {
	title: string;
	subtitle: string;
	icon: PixelIconSource;
	action: 'onPrivacySettings' | 'onLinkedAccounts' | 'onMyDevices';
};
