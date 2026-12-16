import { TEST_CACHE } from '@test-support/QueryConfig';
import { Alert } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PrivacySettingsContainer } from '@/domains/user/domains/profile/features/privacy-settings/components/PrivacySettingsContainer';
import { privacyApi } from '@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/privacyApi';
import { apiErrorMessage } from '@test-support/mocks/shared/features/backend/lib/apiErrorMessage';
import { showError } from '@test-support/mocks/shared/features/theme/lib/toast';
import { noop } from '@test-support/noop';
import { signIn } from '@test-support/signIn';
import { provideTheme } from '@test-support/provideTheme';
import { restoreAsyncStorageImplementations } from '@test-support/restoreAsyncStorageImplementations';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);

jest.mock('@/shared/features/backend/lib/apiErrorMessage', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiErrorMessage'),
);

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

jest.mock('@/domains/user/domains/profile/shared/features/profile/lib/privacyApi', () =>
	require('@test-support/mocks/domains/user/domains/profile/shared/features/profile/lib/privacyApi'),
);

type LeaveEvent = { data: { action: { type: string } } };

const mockGoBack = jest.fn();
const mockDispatch = jest.fn();
let mockPreventRemove = false;
let mockOnPreventRemove: (event: LeaveEvent) => void = noop;

jest.mock('@react-navigation/native', () => ({
	useNavigation: () => ({ goBack: mockGoBack, dispatch: mockDispatch }),
	usePreventRemove: (prevent: boolean, callback: (event: LeaveEvent) => void) => {
		mockPreventRemove = prevent;
		mockOnPreventRemove = callback;
	},
}));

const BACK = { type: 'GO_BACK' };

type AlertButtons = NonNullable<Parameters<typeof Alert.alert>[2]>;

function pressBack(): void {
	if (mockPreventRemove) mockOnPreventRemove({ data: { action: BACK } });
	else mockDispatch(BACK);
}

function renderLoaded(): Promise<void> {
	const client = new QueryClient({
		defaultOptions: {
			queries: { retry: false, ...TEST_CACHE },
			mutations: { retry: false, ...TEST_CACHE },
		},
	});
	render(
		<QueryClientProvider client={client}>
			<PrivacySettingsContainer />
		</QueryClientProvider>,
	);
	return screen.findByText('Choisissez qui peut voir vos informations').then(() => undefined);
}

describe('PrivacySettingsScreen leave guard', () => {
	beforeEach(() => {
		signIn('me');
		jest.mocked(apiErrorMessage).mockImplementation((_error, fallback) => fallback);
		restoreAsyncStorageImplementations();
		mockGoBack.mockImplementation(() => pressBack());
		mockPreventRemove = false;
		jest.spyOn(Alert, 'alert').mockImplementation(() => {});
		jest.mocked(privacyApi.getPrivacySettings).mockResolvedValue({
			userId: 'me',
			createdAt: '2026-10-01T00:00:00Z',
			updatedAt: '2026-10-01T00:00:00Z',
			emailVisibility: 'private',
			bioVisibility: 'public',
			avatarVisibility: 'public',
			musicPreferencesVisibility: 'public',
		});
		jest.mocked(privacyApi.updatePrivacySettings).mockResolvedValue({} as never);
	});

	it('leaves at once when nothing changed', async () => {
		await renderLoaded();

		pressBack();

		expect(Alert.alert).not.toHaveBeenCalled();
		expect(mockDispatch).toHaveBeenCalledWith(BACK);
	});

	it('asks before dropping unsaved changes', async () => {
		await renderLoaded();
		fireEvent.press(screen.getAllByText('Privé')[0]);

		pressBack();

		expect(Alert.alert).toHaveBeenCalledWith('Quitter sans enregistrer ?', expect.any(String), [
			expect.objectContaining({ text: 'Annuler', style: 'cancel' }),
			expect.objectContaining({ text: 'Quitter sans enregistrer', style: 'destructive' }),
		]);
		expect(mockDispatch).not.toHaveBeenCalled();

		const buttons = (Alert.alert as jest.Mock).mock.calls[0][2] as AlertButtons;
		buttons.find((b) => b.text === 'Annuler')?.onPress?.();
		expect(mockDispatch).not.toHaveBeenCalled();

		buttons.find((b) => b.text === 'Quitter sans enregistrer')?.onPress?.();
		expect(mockDispatch).toHaveBeenCalledWith(BACK);
	});

	it('leaves without asking once the changes are saved', async () => {
		await renderLoaded();
		fireEvent.press(screen.getAllByText('Privé')[0]);

		fireEvent.press(screen.getByText('Enregistrer'));

		await waitFor(() => expect(mockGoBack).toHaveBeenCalledWith());
		expect(privacyApi.updatePrivacySettings).toHaveBeenCalledWith(
			expect.objectContaining({ avatarVisibility: 'private' }),
		);
		expect(Alert.alert).not.toHaveBeenCalled();
		expect(mockDispatch).toHaveBeenCalledWith(BACK);
	});

	it('still asks when back is pressed during a save that then fails', async () => {
		let failSave: (error: Error) => void = noop;
		jest.mocked(privacyApi.updatePrivacySettings).mockReturnValue(
			new Promise((_resolve, reject) => {
				failSave = reject;
			}),
		);
		await renderLoaded();
		fireEvent.press(screen.getAllByText('Privé')[0]);
		fireEvent.press(screen.getByText('Enregistrer'));

		pressBack();
		expect(Alert.alert).toHaveBeenCalledTimes(1);

		await act(async () => {
			failSave(new Error('network'));
		});
		expect(showError).toHaveBeenCalledWith(
			"Impossible d'enregistrer les paramètres de confidentialité",
		);

		pressBack();
		expect(Alert.alert).toHaveBeenCalledTimes(2);
		expect(mockGoBack).not.toHaveBeenCalled();
		expect(mockDispatch).not.toHaveBeenCalled();
	});
});
