import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';

export type ActionSheetHeading = {
	title?: string | undefined;
	subtitle?: string | undefined;
	onBack?: (() => void) | undefined;
};

export type ActionSheetPlacement = {
	anchor?: MenuAnchor | null;
	tall?: boolean;
};

export type ActionSheetMode = 'menu' | 'dialog' | 'sheet';

export type PlaylistActionsMenu = {
	playlistName: string;
	hasCover: boolean;
	coverLocked: boolean;
	onEdit: () => void;
	onSharing: () => void;
	onDelete: () => void;
	onChangeCover: () => void;
	onRemoveCover: () => void;
};
