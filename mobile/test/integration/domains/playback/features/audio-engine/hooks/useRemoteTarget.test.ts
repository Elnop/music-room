import { act, renderHook } from '@testing-library/react-native';
import { createStore } from 'zustand';
import { useRemoteTarget } from '@/domains/playback/features/audio-engine/hooks/useRemoteTarget';
import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';
import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import { useSocketState } from '@test-support/mocks/shared/features/backend/hooks/useSocketState';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import { showError, showInfo } from '@test-support/mocks/shared/features/theme/lib/toast';
import type {
	ListeningStatus,
	UserListeningStatus,
} from '@/domains/playback/shared/features/player/types/listeningTypes';
import type { UserProfile } from '@/shared/features/users/userTypes';
import type { SocketState } from '@/shared/features/backend/types/socketTypes';

const mockSocket = {
	connected: true,
	on: jest.fn(),
	off: jest.fn(),
	emit: jest.fn(),
};
const mockSocketState = { socket: mockSocket, isConnected: true };
const mockLoad = jest.fn();
const mockForget = jest.fn();

jest.mock('@/shared/features/backend/hooks/useSocketState', () =>
	require('@test-support/mocks/shared/features/backend/hooks/useSocketState'),
);
jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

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

function deviceStatus(deviceId: string): ListeningStatus {
	return {
		ownerId: 'friend',
		device: { deviceId, deviceName: 'Tablette', platform: 'android', model: 'Tab' },
		track: { id: 1, title: 'Song', artist: 'Artist', artworkUrl: null },
		isPlaying: true,
		positionMs: 1000,
		updatedAt: '2026-10-15T00:00:00Z',
	};
}

function handler<T>(event: string) {
	const calls = mockSocket.on.mock.calls.filter((call) => call[0] === event);
	return calls[calls.length - 1]?.[1] as (data: T) => void;
}

function connect() {
	return connectStore.getState();
}

const initialQueueState = queueStore.getState();

beforeEach(() => {
	jest.clearAllMocks();
	jest.spyOn(console, 'error').mockImplementation(() => undefined);
	jest
		.mocked(useSocketState)
		.mockImplementation(<T>(selector: (state: SocketState) => T) =>
			selector(mockSocketState as unknown as SocketState),
		);
	queueStore.setState({ ...initialQueueState, load: mockLoad, forget: mockForget }, true);
	testSessionStore.setState({ user: { id: 'me' } as UserProfile, isAuthenticated: true });
	connectStore.setState({
		target: { kind: 'local' },
		remoteStatus: null,
		controlPending: false,
	});
});

afterEach(() => {
	jest.mocked(console.error).mockRestore();
	queueStore.setState(initialQueueState, true);
});

describe('useRemoteTarget', () => {
	it('does nothing in local mode', () => {
		renderHook(() => useRemoteTarget());
		expect(mockSocket.emit).not.toHaveBeenCalled();
		expect(mockLoad).not.toHaveBeenCalled();
	});

	it('subscribes to the friend, loads their queue, then unsubscribes and forgets it', () => {
		renderHook(() => useRemoteTarget());
		act(() => connect().setRemote({ ownerId: 'friend', deviceId: 'tablet' }));

		expect(mockSocket.emit).toHaveBeenCalledWith('listening:subscribe', 'friend');
		expect(mockLoad).toHaveBeenCalledWith('friend');

		act(() => connect().setLocal());
		expect(mockSocket.emit).toHaveBeenCalledWith('listening:unsubscribe', 'friend');
		expect(mockForget).toHaveBeenCalledWith('friend');
	});

	it('keeps my own queue when driving one of my devices', () => {
		renderHook(() => useRemoteTarget());
		act(() => connect().setRemote({ ownerId: 'me', deviceId: 'tablet' }));
		expect(mockSocket.emit).toHaveBeenCalledWith('listening:subscribe', 'me');
		act(() => connect().setLocal());
		expect(mockLoad).not.toHaveBeenCalled();
		expect(mockForget).not.toHaveBeenCalled();
	});

	it("keeps the targeted device's status and ignores other owners", () => {
		renderHook(() => useRemoteTarget());
		act(() => connect().setRemote({ ownerId: 'friend', deviceId: 'tablet' }));
		const onStatus = handler<UserListeningStatus>('listening:status');

		act(() => onStatus({ ownerId: 'stranger', devices: [] }));
		expect(connect().target.kind).toBe('remote');

		const tablet = deviceStatus('tablet');
		act(() => onStatus({ ownerId: 'friend', devices: [deviceStatus('phone'), tablet] }));
		expect(connect().remoteStatus).toBe(tablet);
	});

	it('goes back to local when the device leaves the status', () => {
		renderHook(() => useRemoteTarget());
		act(() => connect().setRemote({ ownerId: 'friend', deviceId: 'tablet' }));
		act(() =>
			handler<UserListeningStatus>('listening:status')({
				ownerId: 'friend',
				devices: [deviceStatus('phone')],
			}),
		);
		expect(connect().target).toStrictEqual({ kind: 'local' });
		expect(showInfo).toHaveBeenCalledWith('Appareil hors ligne');
	});

	it('goes back to local on control:revoked for that owner only', () => {
		renderHook(() => useRemoteTarget());
		act(() => connect().setRemote({ ownerId: 'friend', deviceId: 'tablet' }));
		const onRevoked = handler<{ ownerId: string }>('control:revoked');

		act(() => onRevoked({ ownerId: 'other' }));
		expect(connect().target.kind).toBe('remote');

		act(() => onRevoked({ ownerId: 'friend' }));
		expect(connect().target).toStrictEqual({ kind: 'local' });
		expect(showInfo).toHaveBeenCalledWith('Accès retiré');
	});

	it('toasts the control:error answering its own play / pause only', () => {
		renderHook(() => useRemoteTarget());
		act(() => connect().setRemote({ ownerId: 'friend', deviceId: 'tablet' }));
		const onError = handler<{ code: string; message: string }>('control:error');
		const offline = { code: 'DEVICE_OFFLINE', message: 'offline' };

		act(() => onError(offline));
		expect(showError).not.toHaveBeenCalled();

		act(() => connect().setControlPending(true));
		act(() => onError(offline));
		expect(showError).toHaveBeenCalledWith("Cet appareil n'est plus en ligne");
		expect(connect().controlPending).toBe(false);
	});

	it('clears the pending action on its control:success', () => {
		renderHook(() => useRemoteTarget());
		act(() => connect().setRemote({ ownerId: 'friend', deviceId: 'tablet' }));
		act(() => connect().setControlPending(true));
		act(() =>
			handler<{ targetUserId: string; targetDeviceId: string }>('control:success')({
				targetUserId: 'friend',
				targetDeviceId: 'tablet',
			}),
		);
		expect(connect().controlPending).toBe(false);
	});

	it('goes back to local when the subscription is refused', () => {
		renderHook(() => useRemoteTarget());
		act(() => connect().setRemote({ ownerId: 'friend', deviceId: 'tablet' }));
		act(() =>
			handler<{ code: string; message: string }>('listening:error')({
				code: 'NOT_AUTHORIZED',
				message: 'no',
			}),
		);
		expect(connect().target).toStrictEqual({ kind: 'local' });
		expect(showInfo).toHaveBeenCalledWith('Accès refusé à cet appareil');
	});

	it('shares the listening room with another holder', () => {
		const other = renderHook(() => useRemoteTarget());
		const holder = renderHook(() => useRemoteTarget());
		act(() => connect().setRemote({ ownerId: 'friend', deviceId: 'tablet' }));
		expect(
			mockSocket.emit.mock.calls.filter((call) => call[0] === 'listening:subscribe'),
		).toHaveLength(1);

		holder.unmount();
		expect(mockSocket.emit).not.toHaveBeenCalledWith('listening:unsubscribe', 'friend');
		other.unmount();
		expect(mockSocket.emit).toHaveBeenCalledWith('listening:unsubscribe', 'friend');
	});
});
