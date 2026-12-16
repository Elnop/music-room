import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { BackendUrlActions } from '@/features/shell/components/presenters/BackendUrlActions';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

const field = {
	draft: 'https://a.test',
	currentUrl: 'https://b.test',
	error: undefined,
	isSaving: false,
};

describe('BackendUrlActions', () => {
	it('gives each button the full row width so the reset label is not squeezed', () => {
		render(<BackendUrlActions field={field} onSave={jest.fn()} onReset={jest.fn()} />);

		const reset = screen.getByLabelText('Rétablir par défaut');
		const { width } = StyleSheet.flatten(reset.props['style']);
		expect(width).toBe('100%');
	});
});
