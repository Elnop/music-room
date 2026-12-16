import { Tiny5_400Regular } from '@expo-google-fonts/tiny5/400Regular';
import { Jersey10_400Regular } from '@expo-google-fonts/jersey-10/400Regular';
import { Silkscreen_400Regular } from '@expo-google-fonts/silkscreen/400Regular';

export const FONT_FAMILIES = {
	regular: 'Tiny5_400Regular',
	mono: 'Silkscreen_400Regular',
	display: 'Jersey10_400Regular',
} as const;

export const FONT_ASSETS = {
	[FONT_FAMILIES.regular]: Tiny5_400Regular,
	[FONT_FAMILIES.mono]: Silkscreen_400Regular,
	[FONT_FAMILIES.display]: Jersey10_400Regular,
};
