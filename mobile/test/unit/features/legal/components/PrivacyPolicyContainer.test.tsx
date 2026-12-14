import { fireEvent, render, screen } from '@testing-library/react-native';
import { PrivacyPolicyContainer } from '@/features/legal/components/PrivacyPolicyContainer';
import { openExternalUrl } from '@test-support/mocks/shared/features/external-links/openExternalUrl';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);
jest.mock('@/shared/features/external-links/openExternalUrl', () =>
	require('@test-support/mocks/shared/features/external-links/openExternalUrl'),
);

describe('PrivacyPolicyContainer', () => {
	it('shows every section of the policy', () => {
		render(<PrivacyPolicyContainer />);

		for (const title of [
			'Données collectées',
			'Utilisation',
			'Données utilisateur Google',
			'Qui traite vos données',
			'Conservation et suppression',
			'Vos droits',
			'Sécurité',
			'Enfants',
			'Modifications',
			'Contact',
		]) {
			expect(screen.getByText(title)).toBeTruthy();
		}
		expect(screen.getByText('Dernière mise à jour : 25 octobre 2026')).toBeTruthy();
	});

	it('opens its links outside the app', () => {
		render(<PrivacyPolicyContainer />);

		fireEvent.press(screen.getByText('CNIL'));
		fireEvent.press(screen.getAllByText('leon.perrotin@gmail.com')[0]);

		expect(openExternalUrl).toHaveBeenNthCalledWith(1, 'https://www.cnil.fr', expect.any(Function));
		expect(openExternalUrl).toHaveBeenNthCalledWith(
			2,
			'mailto:leon.perrotin@gmail.com',
			expect.any(Function),
		);
	});
});
