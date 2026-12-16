import type { Theme as NavigationTheme } from '@react-navigation/native';
import { FONT_FAMILIES } from '@/shared/features/theme/configs/fontsConfig';

const NAVIGATION_FONT = { fontFamily: FONT_FAMILIES.regular, fontWeight: 'normal' } as const;

export const NAVIGATION_FONTS: NavigationTheme['fonts'] = {
	regular: NAVIGATION_FONT,
	medium: NAVIGATION_FONT,
	bold: NAVIGATION_FONT,
	heavy: NAVIGATION_FONT,
};
