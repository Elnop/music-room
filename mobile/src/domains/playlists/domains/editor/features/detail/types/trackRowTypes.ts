import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';

export type TrackItemState = {
	disabled?: boolean;
	isDragActive?: boolean;
	isCurrent?: boolean;
	isPending?: boolean;
	unavailable?: boolean;
};

export type TrackItemHandlers = {
	onDelete: (trackId: string) => Promise<void>;
	onAddToQueue?: (() => void) | undefined;
	onDragStart?: (() => void) | undefined;
	onShowActions?: ((anchor?: MenuAnchor) => void) | undefined;
	onPress?: (() => void) | undefined;
};

export type TrackRowState = {
	isCurrent: boolean;
	isPending: boolean;
	unavailable: boolean;
	isDragActive: boolean;
};

export type TrackRowActions = {
	onPress?: (() => void) | undefined;
	onShowActions?: ((anchor?: MenuAnchor) => void) | undefined;
	onDragStart?: (() => void) | undefined;
};
