import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { LinkedAccountsContainer } from '@/domains/user/domains/auth/features/linked-accounts/components/LinkedAccountsContainer';
import type {
	GoogleButtonSlot,
	LinkedProvider,
} from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';
import { showError, showSuccess } from '@test-support/mocks/shared/features/theme/lib/toast';
import {
	useLinkedProviders,
	useLinkProvider,
	useUnlinkProvider,
} from '@test-support/mocks/domains/user/domains/auth/features/linked-accounts/hooks/useLinkedProviders';
import { useProviderButtons } from '@test-support/mocks/domains/user/domains/auth/shared/features/auth-client/hooks/useProviderButtons';
import { noop } from '@test-support/noop';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

const password: LinkedProvider = {
	type: 'password',
	connectedAt: '2025-01-01T00:00:00Z',
	isPrimary: true,
};
const google: LinkedProvider = {
	type: 'google',
	connectedAt: '2025-02-01T00:00:00Z',
	isPrimary: false,
};

let mockGoogleCredential: () => void = noop;

jest.mock('@/domains/user/domains/auth/features/linked-accounts/hooks/useLinkedProviders', () =>
	require('@test-support/mocks/domains/user/domains/auth/features/linked-accounts/hooks/useLinkedProviders'),
);

jest.mock('@/domains/user/domains/auth/shared/features/auth-client/hooks/useProviderButtons', () =>
	require('@test-support/mocks/domains/user/domains/auth/shared/features/auth-client/hooks/useProviderButtons'),
);

type ProvidersQuery = ReturnType<typeof useLinkedProviders>;
type LinkMutation = ReturnType<typeof useLinkProvider>;
type UnlinkMutation = ReturnType<typeof useUnlinkProvider>;

const mockLinkProvider = jest.fn();
const mockUnlinkProvider = jest.fn();

function provideProviders(data: LinkedProvider[] | undefined, error: Error | null = null) {
	jest.mocked(useLinkedProviders).mockReturnValue({
		data,
		isLoading: false,
		error,
		errorUpdatedAt: error ? Date.now() : 0,
		isFetchedAfterMount: Boolean(error),
	} as unknown as ProvidersQuery);
}

function provideGoogleButton(button: GoogleButtonSlot | undefined) {
	jest.mocked(useProviderButtons).mockImplementation((onCredential) => {
		mockGoogleCredential = onCredential;
		return button;
	});
}

beforeEach(() => {
	jest.mocked(useLinkProvider).mockReturnValue({
		mutateAsync: mockLinkProvider,
	} as unknown as LinkMutation);
	jest.mocked(useUnlinkProvider).mockReturnValue({
		mutateAsync: mockUnlinkProvider,
	} as unknown as UnlinkMutation);
	provideProviders([password, google]);
	provideGoogleButton(undefined);
});

describe('LinkedAccountsScreen', () => {
	it('lists each sign-in method with its state', () => {
		render(<LinkedAccountsContainer />);

		expect(screen.getByTestId('linked-account-password')).toHaveTextContent(/Lié · Principal/u);
		expect(screen.getByLabelText('Délier Google')).toBeTruthy();
		expect(screen.getByLabelText('Lier Facebook')).toBeTruthy();
		expect(screen.queryByLabelText(/Lier Email|Délier Email/u)).toBeNull();
	});

	it('shows error state when providers could not be loaded', () => {
		provideProviders(undefined, new Error('Server exploded'));

		render(<LinkedAccountsContainer />);

		expect(screen.getByText('Impossible de charger les comptes liés')).toBeTruthy();
		expect(showError).toHaveBeenCalledWith('Impossible de charger les comptes liés');
	});

	it('links Google when pressing Lier Google', async () => {
		provideProviders([password]);
		mockLinkProvider.mockResolvedValueOnce(undefined);

		render(<LinkedAccountsContainer />);
		fireEvent.press(screen.getByLabelText('Lier Google'));

		await waitFor(() => {
			expect(mockLinkProvider).toHaveBeenCalledWith('google');
			expect(showSuccess).toHaveBeenCalledWith('Compte Google lié');
		});
	});

	it('unlinks Google when pressing Délier Google', async () => {
		mockUnlinkProvider.mockResolvedValueOnce(undefined);

		render(<LinkedAccountsContainer />);
		fireEvent.press(screen.getByLabelText('Délier Google'));

		await waitFor(() => {
			expect(mockUnlinkProvider).toHaveBeenCalledWith('google');
			expect(showSuccess).toHaveBeenCalledWith('Compte Google délié');
		});
	});

	it('shows error toast when linking fails', async () => {
		provideProviders([password]);
		mockLinkProvider.mockRejectedValueOnce(new Error('Link failed'));

		render(<LinkedAccountsContainer />);
		fireEvent.press(screen.getByLabelText('Lier Google'));

		await waitFor(() => {
			expect(showError).toHaveBeenCalledWith('Impossible de lier le compte Google');
		});
	});

	it('shows error toast when unlinking fails', async () => {
		mockUnlinkProvider.mockRejectedValueOnce(new Error('Unlink failed'));

		render(<LinkedAccountsContainer />);
		fireEvent.press(screen.getByLabelText('Délier Google'));

		await waitFor(() => {
			expect(showError).toHaveBeenCalledWith('Impossible de délier le compte Google');
		});
	});

	it('does not show error toast when sign in was cancelled', async () => {
		provideProviders([password]);
		mockLinkProvider.mockRejectedValueOnce(new Error('SIGN_IN_CANCELLED'));

		render(<LinkedAccountsContainer />);
		fireEvent.press(screen.getByLabelText('Lier Google'));

		await waitFor(() => {
			expect(mockLinkProvider).toHaveBeenCalledWith('google');
		});
		expect(showError).not.toHaveBeenCalled();
	});

	it("links Google from Google's own button on the web", async () => {
		provideProviders([password]);
		provideGoogleButton(jest.fn());
		mockLinkProvider.mockResolvedValueOnce(undefined);

		render(<LinkedAccountsContainer />);

		expect(screen.getByTestId('google-button-slot')).toBeTruthy();
		expect(screen.queryByLabelText('Lier Google')).toBeNull();
		expect(screen.getByLabelText('Lier Facebook')).toBeTruthy();
		mockGoogleCredential();
		await waitFor(() => {
			expect(mockLinkProvider).toHaveBeenCalledWith('google');
			expect(showSuccess).toHaveBeenCalledWith('Compte Google lié');
		});
	});

	it('unlinks Google with the usual button on the web', () => {
		provideGoogleButton(jest.fn());

		render(<LinkedAccountsContainer />);

		expect(screen.getByLabelText('Délier Google')).toBeTruthy();
		expect(screen.queryByTestId('google-button-slot')).toBeNull();
	});
});
