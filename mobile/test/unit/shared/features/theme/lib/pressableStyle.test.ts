import { StyleSheet } from 'react-native';
import { HOVERED_OPACITY, PRESSED_OPACITY } from '@/shared/features/theme/configs/pressableConfig';
import { pressableStyle } from '@/shared/features/theme/lib/pressableStyle';
import { testTheme } from '@test-support/testThemeConfig';

const styles = StyleSheet.create({
	spaced: { margin: testTheme.spacing.xs },
});

describe('pressableStyle', () => {
	it('lightens under the mouse pointer, unless disabled or pressed', () => {
		function opacity(pressed: boolean, hovered: boolean, disabled = false) {
			return StyleSheet.flatten(pressableStyle(styles.spaced, { pressed, hovered }, disabled))
				?.opacity;
		}

		expect(opacity(false, true)).toBe(HOVERED_OPACITY);
		expect(opacity(true, true)).toBe(PRESSED_OPACITY);
		expect(opacity(false, false)).toBeUndefined();
		expect(opacity(false, true, true)).toBeUndefined();
	});
});
