import { render, screen } from '@testing-library/react-native';
import { FormError } from '@/shared/features/theme/components/FormError';

jest.mock('@/shared/features/theme/hooks/useTheme', () => {
	const { originalTheme } = jest.requireActual('@/features/shell/configs/originalThemeConfig');
	return { useTheme: () => ({ theme: originalTheme }) };
});

describe('FormError', () => {
	it('shows the message', () => {
		render(<FormError message="Invalid email" />);
		expect(screen.getByText('Invalid email')).toBeTruthy();
	});

	it('renders nothing for an empty message', () => {
		render(<FormError message="" />);
		expect(screen.toJSON()).toBeNull();
	});
});
