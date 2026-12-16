import { render, screen } from '@testing-library/react-native';
import { FormError } from '@/shared/features/theme/components/FormError';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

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
