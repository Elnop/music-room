import { FIXED_COLORS } from '@/shared/features/theme/configs/tokensThemeConfig';
import { contrast } from '@/shared/features/theme/lib/hexContrast';

const DARK_TEXT = FIXED_COLORS.inkDark;
const LIGHT_TEXT = FIXED_COLORS.inkLight;
const MIN_READABLE_CONTRAST = 4.5;

export function textColorOn(background: string): string {
	return contrast(background, DARK_TEXT) >= contrast(background, LIGHT_TEXT)
		? DARK_TEXT
		: LIGHT_TEXT;
}

export function readableTextOn(background: string): string {
	const ink = textColorOn(background);
	if (contrast(background, ink) >= MIN_READABLE_CONTRAST) return ink;
	return contrast(background, FIXED_COLORS.pureBlack) >=
		contrast(background, FIXED_COLORS.pureWhite)
		? FIXED_COLORS.pureBlack
		: FIXED_COLORS.pureWhite;
}

export function isDarkBackground(background: string): boolean {
	return textColorOn(background) === LIGHT_TEXT;
}
