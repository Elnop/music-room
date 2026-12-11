import { textColorOn } from '@/features/shell/lib/textContrast';
import { FIXED_COLORS } from '@/shared/features/theme/configs/tokensThemeConfig';
import { originalTheme } from '@/features/shell/configs/originalThemeConfig';

describe('textColorOn', () => {
	it.each([
		[originalTheme.colors.error, FIXED_COLORS.inkDark],
		[originalTheme.colors.warning, FIXED_COLORS.inkDark],
	])('uses %s → %s (at least 4.5:1)', (background, text) => {
		expect(textColorOn(background)).toBe(text);
	});
});
