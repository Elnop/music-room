import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { FONT_FAMILIES } from '@/shared/features/theme/configs/fontsConfig';
import { TextInput } from '@/shared/features/theme/components/TextInput';
import { testTheme } from '@test-support/testThemeConfig';

const INPUT_SIZE = testTheme.typography.sizes.lg;

const styles = StyleSheet.create({
	input: { fontSize: INPUT_SIZE },
});

function fontOf(testID: string) {
	return StyleSheet.flatten(screen.getByTestId(testID).props['style'])?.fontFamily;
}

describe('TextInput', () => {
	it('sets the regular brand family under the given style', () => {
		render(<TextInput testID="input" style={styles.input} />);

		expect(fontOf('input')).toBe(FONT_FAMILIES.regular);
		const { fontSize } = StyleSheet.flatten(screen.getByTestId('input').props['style']);
		expect(fontSize).toBe(INPUT_SIZE);
	});

	it('sets no font variant, Tiny5 having no fi ligature to turn off', () => {
		render(<TextInput testID="input" />);

		const { fontVariant } = StyleSheet.flatten(screen.getByTestId('input').props['style']);
		expect(fontVariant).toBeUndefined();
	});
});
