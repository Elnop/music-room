import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { FONT_FAMILIES } from '@/shared/features/theme/configs/fontsConfig';
import { Text } from '@/shared/features/theme/components/Text';

const styles = StyleSheet.create({
	display: { fontFamily: FONT_FAMILIES.display },
	mono: { fontFamily: FONT_FAMILIES.mono },
});

function fontOf(testID: string) {
	return StyleSheet.flatten(screen.getByTestId(testID).props['style'])?.fontFamily;
}

function variantOf(testID: string) {
	return StyleSheet.flatten(screen.getByTestId(testID).props['style'])?.fontVariant;
}

describe('Text', () => {
	it('sets no font variant, Tiny5 having no fi ligature to turn off', () => {
		render(<Text testID="plain">Modifier</Text>);

		expect(variantOf('plain')).toBeUndefined();
	});

	it('sets the regular brand family on an unstyled text', () => {
		render(<Text testID="plain">Hello</Text>);

		expect(fontOf('plain')).toBe(FONT_FAMILIES.regular);
	});

	it('lets the style pick another family', () => {
		render(
			<Text testID="title" style={styles.display}>
				Title
			</Text>,
		);

		expect(fontOf('title')).toBe(FONT_FAMILIES.display);
	});

	it('leaves a nested text to inherit its parent family', () => {
		render(
			<Text style={styles.mono}>
				Hello <Text testID="nested">Bob</Text>
			</Text>,
		);

		expect(fontOf('nested')).toBeUndefined();
	});
});
