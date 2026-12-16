import { fireEvent, render, screen } from '@testing-library/react-native';
import { ConnectionBanner } from '@/features/shell/components/presenters/ConnectionBanner';
import { FIXED_COLORS } from '@/shared/features/theme/configs/tokensThemeConfig';
import { provideTheme } from '@test-support/provideTheme';

const retry = jest.fn();

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

beforeEach(() => {
	jest.clearAllMocks();
});

describe('ConnectionBanner', () => {
	it('renders nothing without a status', () => {
		render(<ConnectionBanner status={null} topInset={24} onRetry={retry} />);
		expect(screen.toJSON()).toBeNull();
	});

	it('shows « Hors ligne » when offline, without a retry button', () => {
		render(<ConnectionBanner status="offline" topInset={24} onRetry={retry} />);
		expect(screen.getByText('Hors ligne')).toBeTruthy();
		expect(screen.queryByText('Réessayer')).toBeNull();
		expect(screen.getByTestId('connection-banner').props['accessibilityRole']).toBe('alert');
	});

	it('shows « Reconnexion… » while reconnecting, without a retry button', () => {
		render(<ConnectionBanner status="reconnecting" topInset={24} onRetry={retry} />);
		expect(screen.getByText('Reconnexion…')).toBeTruthy();
		expect(screen.queryByText('Réessayer')).toBeNull();
	});

	it('shows « Connexion perdue » and retries on « Réessayer »', () => {
		render(<ConnectionBanner status="failed" topInset={24} onRetry={retry} />);
		expect(screen.getByText('Connexion perdue')).toBeTruthy();

		fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));

		expect(retry).toHaveBeenCalledTimes(1);
	});

	it('sits under the status bar', () => {
		render(<ConnectionBanner status="offline" topInset={24} onRetry={retry} />);
		expect(screen.getByTestId('connection-banner')).toHaveStyle({ paddingTop: 24 });
	});

	it('picks a readable text color on the background', () => {
		render(<ConnectionBanner status="failed" topInset={0} onRetry={retry} />);
		expect(screen.getByText('Connexion perdue')).toHaveStyle({ color: FIXED_COLORS.inkDark });
	});
});
