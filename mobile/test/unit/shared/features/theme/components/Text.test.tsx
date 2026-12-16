import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { FONT_FAMILIES } from '@/shared/features/theme/configs/fontsConfig';
import { Text } from '@/shared/features/theme/components/Text';

const styles = StyleSheet.create({
	bold: { fontFamily: FONT_FAMILIES.bold },
	semibold: { fontFamily: FONT_FAMILIES.semibold },
});

function fontOf(testID: string) {
	return StyleSheet.flatten(screen.getByTestId(testID).props['style'])?.fontFamily;
}

function variantOf(testID: string) {
	return StyleSheet.flatten(screen.getByTestId(testID).props['style'])?.fontVariant;
}

describe('Text', () => {
	it('turns the brand font ligatures off so fi is drawn as f then i', () => {
		render(<Text testID="plain">Modifier</Text>);

		expect(variantOf('plain')).toStrictEqual(['no-common-ligatures']);
	});

	it('sets the regular brand family on an unstyled text', () => {
		render(<Text testID="plain">Hello</Text>);

		expect(fontOf('plain')).toBe(FONT_FAMILIES.regular);
	});

	it('lets the style pick another weight', () => {
		render(
			<Text testID="title" style={styles.bold}>
				Title
			</Text>,
		);

		expect(fontOf('title')).toBe(FONT_FAMILIES.bold);
	});

	it('leaves a nested text to inherit its parent family', () => {
		render(
			<Text style={styles.semibold}>
				Hello <Text testID="nested">Bob</Text>
			</Text>,
		);

		expect(fontOf('nested')).toBeUndefined();
	});
});
