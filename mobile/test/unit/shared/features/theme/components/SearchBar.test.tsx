import { StyleSheet, Platform } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { testTheme as originalTheme } from '@test-support/testThemeConfig';
import { SearchBar } from '@/shared/features/theme/components/SearchBar';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

describe('SearchBar', () => {
	it('shows the value and the default placeholder', () => {
		render(<SearchBar value="daft" onChangeText={jest.fn()} />);
		expect(screen.getByPlaceholderText('Rechercher…').props['value']).toBe('daft');
	});

	it('uses a custom placeholder', () => {
		render(<SearchBar value="" onChangeText={jest.fn()} placeholder="Find a track" />);
		expect(screen.getByPlaceholderText('Find a track')).toBeTruthy();
	});

	it('calls onChangeText when typing', () => {
		const onChangeText = jest.fn();
		render(<SearchBar value="" onChangeText={onChangeText} />);

		fireEvent.changeText(screen.getByPlaceholderText('Rechercher…'), 'punk');

		expect(onChangeText).toHaveBeenCalledWith('punk');
	});
});

describe('SearchBar clear and loading (#307)', () => {
	it('has no clear button while the field is empty', () => {
		render(<SearchBar value="" onChangeText={jest.fn()} />);
		expect(screen.queryByLabelText('Effacer la recherche')).toBeNull();
	});

	it('clears the field through onChangeText', () => {
		const onChangeText = jest.fn();
		render(<SearchBar value="punk" onChangeText={onChangeText} />);

		fireEvent.press(screen.getByLabelText('Effacer la recherche'));

		expect(onChangeText).toHaveBeenCalledWith('');
	});

	it('shows a spinner only while loading', () => {
		const { rerender } = render(<SearchBar value="punk" onChangeText={jest.fn()} />);
		expect(screen.queryByTestId('search-bar-loading')).toBeNull();

		rerender(<SearchBar value="punk" onChangeText={jest.fn()} loading />);

		expect(screen.getByTestId('search-bar-loading')).toBeTruthy();
	});

	it('frames the bar in the primary colour while the field has the focus on the web', () => {
		jest.replaceProperty(Platform, 'OS', 'web');
		render(<SearchBar value="" onChangeText={jest.fn()} />);
		const input = screen.getByPlaceholderText('Rechercher…');
		function frame() {
			let node = input.parent;
			while (node && StyleSheet.flatten(node.props['style'])?.height !== 44) node = node.parent;
			return StyleSheet.flatten(node?.props['style']);
		}

		fireEvent(input, 'focus');
		expect(frame().boxShadow).toContain(originalTheme.colors.primary);

		fireEvent(input, 'blur');
		expect(frame().boxShadow).toBeUndefined();
	});
});
