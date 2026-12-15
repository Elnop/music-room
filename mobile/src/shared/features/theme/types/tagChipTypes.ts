import type { PixelIconSource } from '@/shared/features/theme/types/pixelIconTypes';

export type TagChipSize = 'sm' | 'md' | 'lg';

export type TagChipProps = {
	label: string;
	color: string;
	icon: PixelIconSource;
	selected?: boolean;
	disabled?: boolean;
	onPress?: () => void;
	size?: TagChipSize;
};
