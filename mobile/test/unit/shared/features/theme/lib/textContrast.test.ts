import { readableTextOn, textColorOn } from '@/shared/features/theme/lib/textContrast';
import { FIXED_COLORS } from '@/shared/features/theme/configs/tokensThemeConfig';
import { testTheme as originalTheme } from '@test-support/testThemeConfig';

describe('textColorOn', () => {
	it.each([
		[originalTheme.colors.error, FIXED_COLORS.inkDark],
		[originalTheme.colors.warning, FIXED_COLORS.inkDark],
	])('uses %s → %s (at least 4.5:1)', (background, text) => {
		expect(textColorOn(background)).toBe(text);
	});

	it('picks the light ink on a dark background and the dark ink on a light one', () => {
		expect(textColorOn(FIXED_COLORS.inkDark)).toBe(FIXED_COLORS.inkLight);
		expect(textColorOn(FIXED_COLORS.inkLight)).toBe(FIXED_COLORS.inkDark);
	});
});

describe('readableTextOn', () => {
	it('keeps the ink when it reaches 4.5:1', () => {
		expect(readableTextOn(FIXED_COLORS.inkDark)).toBe(FIXED_COLORS.inkLight);
		expect(readableTextOn(FIXED_COLORS.inkLight)).toBe(FIXED_COLORS.inkDark);
	});
});
