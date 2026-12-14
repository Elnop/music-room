import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { createStore } from 'zustand';
import { DevicePickerSheetContainer } from '@/domains/playback/domains/control-delegation/features/device-picker/components/DevicePickerSheetContainer';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';
import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';
import { queueApi } from '@test-support/mocks/domains/playback/shared/features/player/lib/queueApi';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import { musicControlApi } from '@test-support/mocks/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi';
import { ApiError } from '@/shared/features/backend/lib/ApiError';
import { showError } from '@test-support/mocks/shared/features/theme/lib/toast';
import type { DevicePickerResponse } from '@/domains/playback/domains/control-delegation/shared/features/delegation/types/deviceTypes';
import type { UserProfile } from '@/shared/features/users/userTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import { silenceLogger } from '@test-support/silenceLogger';
import { provideTheme } from '@test-support/provideTheme';
import { stubDeviceId } from '@test-support/stubDeviceId';
import { restoreAsyncStorageImplementations } from '@test-support/restoreAsyncStorageImplementations';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

jest.mock('react-native-safe-area-context', () => ({
	useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock(
	'@/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi',
	() =>
		require('@test-support/mocks/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi'),
);

jest.mock('@/domains/playback/shared/features/player/lib/queueApi', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/lib/queueApi'),
);

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

const mockGetDevicePicker = jest.mocked(musicControlApi.getDevicePicker);
const transfer = jest.mocked(queueApi.transfer);

function device(deviceId: string, deviceName: string, online = true) {
	return {
		deviceId,
		deviceName,
		platform: 'android',
		model: 'Model',
		lastSeenAt: '2026-10-15T00:00:00Z',
		access: 'all-devices' as const,
		online,
	};
}

const picker: DevicePickerResponse = {
	owners: [
		{
			ownerId: 'me',
			username: 'moi',
			isSelf: true,
			devices: [
				device('phone', 'Mon téléphone'),
				device('tablet', 'Ma tablette', false),
				device('pc', 'Mon PC'),
			],
		},
		{
			ownerId: 'lea',
			username: 'Léa',
			isSelf: false,
			devices: [device('lea-tab', 'Tablette de Léa')],
		},
	],
};

const soundCloudTrack: SoundCloudTrack = {
	id: 7,
	title: 'Song',
	description: null,
	duration: 180_000,
	genre: null,
	artwork_url: null,
	permalink_url: 'https://soundcloud.com/artist/song',
	user: { id: 1, username: 'Artist', avatar_url: null, permalink_url: '' },
	playable: true,
};

const onClose = jest.fn();

const testSessionStore = createStore<SessionView>(() => ({
	user: { id: 'me' } as UserProfile,
	accessToken: 'test-token',
	isAuthenticated: true,
}));

registerAuthSession({
	store: testSessionStore,
	isTokenExpiringSoon: () => false,
	refreshAccessToken: async () => true,
});

const initialPlayerState = playerStore.getState();

async function renderSheet() {
	render(<DevicePickerSheetContainer visible onClose={onClose} />);
	await screen.findByText('Mon PC');
}

beforeEach(() => {
	jest.clearAllMocks();
	restoreAsyncStorageImplementations();
	stubDeviceId('phone');
	silenceLogger();
	testSessionStore.setState({ user: { id: 'me' } as UserProfile, isAuthenticated: true });
	queueStore.getState().reset();
	connectStore.setState({
		target: { kind: 'local' },
		remoteStatus: null,
		controlPending: false,
	});
	playerStore.setState(
		{ ...initialPlayerState, currentTrack: soundCloudTrack, queueItemId: 'i1' },
		true,
	);
	mockGetDevicePicker.mockResolvedValue(picker);
	transfer.mockResolvedValue({ ownerId: 'me', deviceId: 'pc', queue: null });
});

describe('DevicePickerSheetContainer', () => {
	it('lists this phone, my devices and my friends by owner', async () => {
		await renderSheet();
		for (const text of [
			'Ce téléphone',
			'Mes appareils',
			'Appareils de mes amis',
			'Mon téléphone',
			'Ma tablette',
			'Léa',
			'Tablette de Léa',
		]) {
			expect(screen.getByText(text)).toBeTruthy();
		}
	});

	it('greys out and disables offline devices', async () => {
		await renderSheet();
		expect(screen.getByLabelText('Ma tablette')).toBeDisabled();
		expect(screen.getByText('Hors ligne')).toBeTruthy();
		fireEvent.press(screen.getByLabelText('Ma tablette'));
		expect(transfer).not.toHaveBeenCalled();
	});

	it('marks this phone as active in local mode', async () => {
		await renderSheet();
		expect(screen.getByLabelText('Mon téléphone').props.accessibilityState.selected).toBe(true);
		expect(screen.getByText('En cours')).toBeTruthy();
	});

	it('marks the remote target as active in remote mode', async () => {
		connectStore.setState({ target: { kind: 'remote', ownerId: 'lea', deviceId: 'lea-tab' } });
		await renderSheet();
		expect(screen.getByLabelText('Tablette de Léa').props.accessibilityState.selected).toBe(true);
		expect(screen.getByLabelText('Mon téléphone').props.accessibilityState.selected).toBe(false);
	});

	it('ignores a tap on the active device', async () => {
		await renderSheet();
		fireEvent.press(screen.getByLabelText('Mon téléphone'));
		expect(transfer).not.toHaveBeenCalled();
		expect(onClose).not.toHaveBeenCalled();
	});

	it('transfers to the tapped device and closes', async () => {
		await renderSheet();
		fireEvent.press(screen.getByLabelText('Mon PC'));
		await waitFor(() => expect(onClose).toHaveBeenCalledWith());
		expect(transfer).toHaveBeenCalledWith(
			expect.objectContaining({
				targetUserId: 'me',
				targetDeviceId: 'pc',
				playing: { queueItemId: 'i1' },
			}),
		);
		expect(connectStore.getState().target).toMatchObject({ kind: 'remote', deviceId: 'pc' });
	});

	it('keeps the target and stays open when the transfer is refused', async () => {
		transfer.mockRejectedValue(new ApiError('offline', 'DEVICE_OFFLINE', undefined, 409));
		await renderSheet();
		fireEvent.press(screen.getByLabelText('Tablette de Léa'));
		await waitFor(() => expect(showError).toHaveBeenCalledWith("Cet appareil n'est plus en ligne"));
		expect(onClose).not.toHaveBeenCalled();
		expect(connectStore.getState().target).toStrictEqual({ kind: 'local' });
	});

	it('shows the spinner, not the old list, while reloading on reopen', async () => {
		const view = render(<DevicePickerSheetContainer visible onClose={onClose} />);
		await screen.findByText('Mon PC');
		view.rerender(<DevicePickerSheetContainer visible={false} onClose={onClose} />);
		mockGetDevicePicker.mockReturnValueOnce(new Promise(() => undefined));
		view.rerender(<DevicePickerSheetContainer visible onClose={onClose} />);
		expect(screen.getByTestId('picker-loading')).toBeTruthy();
		expect(screen.queryByText('Mon PC')).toBeNull();
	});

	it('offers a retry when the list fails to load', async () => {
		mockGetDevicePicker.mockRejectedValueOnce(new Error('network'));
		render(<DevicePickerSheetContainer visible onClose={onClose} />);
		fireEvent.press(await screen.findByText('Réessayer'));
		expect(await screen.findByText('Mon PC')).toBeTruthy();
		expect(mockGetDevicePicker).toHaveBeenCalledTimes(2);
	});
});
