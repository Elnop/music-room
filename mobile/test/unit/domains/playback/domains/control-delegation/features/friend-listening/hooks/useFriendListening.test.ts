import { act, renderHook } from '@testing-library/react-native';
import { useFriendListening } from '@/domains/playback/domains/control-delegation/features/friend-listening/hooks/useFriendListening';
import { controlErrorMessage } from '@/shared/features/control-error/controlErrorMessage';
import { musicControlApi } from '@/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi';
import { logger } from '@/shared/features/logging/logger';

const mockSocket = {
	connected: true,
	on: jest.fn(),
	off: jest.fn(),
	emit: jest.fn(),
};

const mockSocketState = { socket: mockSocket, isConnected: true };

jest.mock('@/shared/features/backend/hooks/useSocketState', () => ({
	useSocketState: (selector: (state: typeof mockSocketState) => unknown) =>
		selector(mockSocketState),
}));

jest.mock(
	'@/domains/playback/domains/control-delegation/shared/features/delegation/musicControlApi',
	() => ({
		musicControlApi: { getControllableDevices: jest.fn() },
	}),
);

const mockGetControllable = musicControlApi.getControllableDevices as jest.Mock;

beforeEach(() => {
	jest.clearAllMocks();
	jest.useFakeTimers();
	jest.spyOn(logger, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
	jest.useRealTimers();
	jest.restoreAllMocks();
});

const FRIEND = 'friend-1';

function status(deviceId: string) {
	return {
		ownerId: FRIEND,
		device: { deviceId, deviceName: deviceId, platform: 'android', model: 'Pixel' },
		track: { id: 1, title: 'Song', artist: 'Artist', artworkUrl: null },
		isPlaying: true,
		positionMs: 0,
		updatedAt: '2026-10-09T00:00:00Z',
	};
}

function controllable(ids: string[], allDevices = false) {
	return {
		allDevices,
		devices: ids.map((deviceId) => ({
			deviceId,
			deviceName: deviceId,
			platform: 'android',
			model: 'Pixel',
			lastSeenAt: '2026-10-09T00:00:00Z',
			access: 'license' as const,
		})),
	};
}

function emitted(event: string) {
	return mockSocket.emit.mock.calls.filter((call) => call[0] === event);
}

async function renderFriend() {
	const hook = renderHook(() => useFriendListening(FRIEND));
	await act(async () => {
		await Promise.resolve();
	});
	await act(async () => {
		jest.advanceTimersByTime(500);
	});
	return hook;
}

async function receive(event: string, data: unknown) {
	const calls = mockSocket.on.mock.calls.filter((call) => call[0] === event);
	const handle = calls[calls.length - 1]?.[1] as (data: unknown) => void;
	await act(async () => {
		handle(data);
	});
}

describe('useFriendListening', () => {
	it('license on A only: subscribes, A controllable, B not, no command to B', async () => {
		mockGetControllable.mockResolvedValue(controllable(['A']));
		const { result, unmount } = await renderFriend();

		expect(mockGetControllable).toHaveBeenCalledWith(FRIEND);
		expect(mockSocket.emit).toHaveBeenCalledWith('listening:subscribe', FRIEND);

		await receive('listening:status', { ownerId: FRIEND, devices: [status('A'), status('B')] });

		expect(result.current.canControl).toBe(true);
		expect(result.current.devices.map((d) => [d.device.deviceId, d.controllable])).toStrictEqual([
			['A', true],
			['B', false],
		]);

		act(() => result.current.remotePlay('B'));
		act(() => result.current.remotePause('B'));
		expect(emitted('control:action')).toHaveLength(0);

		act(() => result.current.remotePlay('A'));
		expect(mockSocket.emit).toHaveBeenCalledWith('control:action', {
			targetUserId: FRIEND,
			targetDeviceId: 'A',
			action: 'play',
		});

		unmount();
	});

	it('all devices: every device controllable', async () => {
		mockGetControllable.mockResolvedValue(controllable(['A', 'B'], true));
		const { result, unmount } = await renderFriend();

		await receive('listening:status', { ownerId: FRIEND, devices: [status('A'), status('B')] });

		expect(result.current.devices.every((d) => d.controllable)).toBe(true);
		unmount();
	});

	it('all devices: a device absent from the loaded list is controllable and commanded', async () => {
		mockGetControllable.mockResolvedValue(controllable(['A'], true));
		const { result, unmount } = await renderFriend();

		await receive('listening:status', { ownerId: FRIEND, devices: [status('A'), status('NEW')] });

		expect(result.current.devices.find((d) => d.device.deviceId === 'NEW')?.controllable).toBe(
			true,
		);

		act(() => result.current.remotePause('NEW'));
		expect(mockSocket.emit).toHaveBeenCalledWith('control:action', {
			targetUserId: FRIEND,
			targetDeviceId: 'NEW',
			action: 'pause',
		});
		unmount();
	});

	it('all devices without device rows: still subscribes', async () => {
		mockGetControllable.mockResolvedValue(controllable([], true));
		const { result, unmount } = await renderFriend();

		expect(result.current.canControl).toBe(true);
		expect(mockSocket.emit).toHaveBeenCalledWith('listening:subscribe', FRIEND);
		unmount();
	});

	it('no access: no subscription, no devices, canControl false', async () => {
		mockGetControllable.mockResolvedValue(controllable([]));
		const { result, unmount } = await renderFriend();

		expect(emitted('listening:subscribe')).toHaveLength(0);
		expect(result.current.devices).toStrictEqual([]);
		expect(result.current.canControl).toBe(false);
		unmount();
	});

	it('load fails: treated as no access and logged', async () => {
		mockGetControllable.mockRejectedValue(new Error('network'));
		const { result, unmount } = await renderFriend();

		expect(emitted('listening:subscribe')).toHaveLength(0);
		expect(result.current.canControl).toBe(false);
		expect(logger.error).toHaveBeenCalledWith(
			'[MusicControl] Load controllable devices failed:',
			expect.any(Error),
		);
		unmount();
	});

	it('NOT_AUTHORIZED: sets controlError and reloads the controllable list', async () => {
		mockGetControllable.mockResolvedValue(controllable(['A']));
		const { result, unmount } = await renderFriend();

		act(() => result.current.remotePlay('A'));
		await receive('control:error', { code: 'NOT_AUTHORIZED', message: 'Not authorized' });

		expect(result.current.controlError).toStrictEqual({
			code: 'NOT_AUTHORIZED',
			message: 'Not authorized',
		});
		expect(mockGetControllable).toHaveBeenCalledTimes(2);
		unmount();
	});

	it('DEVICE_OFFLINE: sets controlError without reloading', async () => {
		mockGetControllable.mockResolvedValue(controllable(['A']));
		const { result, unmount } = await renderFriend();

		await receive('control:error', { code: 'DEVICE_OFFLINE', message: 'offline' });

		expect(result.current.controlError?.code).toBe('DEVICE_OFFLINE');
		expect(mockGetControllable).toHaveBeenCalledTimes(1);
		unmount();
	});

	it('permission:changed for this friend: reloads and unsubscribes when empty', async () => {
		mockGetControllable.mockResolvedValueOnce(controllable(['A']));
		const { result, unmount } = await renderFriend();
		expect(emitted('listening:subscribe')).toHaveLength(1);

		mockGetControllable.mockResolvedValueOnce(controllable([]));
		await receive('permission:changed', {
			ownerId: 'someone-else',
			targetUserId: 'user-1',
			canControl: false,
		});
		expect(mockGetControllable).toHaveBeenCalledTimes(1);

		await receive('permission:changed', {
			ownerId: FRIEND,
			targetUserId: 'user-1',
			canControl: false,
		});
		await act(async () => {
			await Promise.resolve();
		});

		expect(mockGetControllable).toHaveBeenCalledTimes(2);
		expect(result.current.canControl).toBe(false);
		expect(mockSocket.emit).toHaveBeenCalledWith('listening:unsubscribe', FRIEND);
		unmount();
	});
});

describe('controlErrorMessage', () => {
	it('maps server codes to French toast texts', () => {
		expect(controlErrorMessage({ code: 'NOT_AUTHORIZED', message: 'x' })).toBe(
			'Vous ne pouvez pas contrôler cet appareil',
		);
		expect(controlErrorMessage({ code: 'DEVICE_OFFLINE', message: 'x' })).toBe(
			"Cet appareil n'est plus en ligne",
		);
		expect(controlErrorMessage({ code: 'OTHER', message: 'Server says no' })).toBe(
			'La commande a échoué, réessayez',
		);
	});
});
