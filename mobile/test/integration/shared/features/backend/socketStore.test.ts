import { io } from 'socket.io-client';
import {
	DEVICE_RETRY_DELAY_MS,
	DEVICE_RETRY_MAX,
} from '@/shared/features/backend/configs/socketConfig';
import { socketStore } from '@/shared/features/backend/socketStore';
import { API_CONFIG } from '@/shared/features/backend/configs/apiConfig';
import { notifyBackendUrlChange } from '@/shared/features/backend/lib/backendUrlListeners';
import { notifySessionEnd } from '@/shared/features/backend/lib/sessionEnd';
import { Platform } from 'react-native';
import { createStore } from 'zustand';
import { reportBackendError } from '@test-support/mocks/shared/features/backend/lib/backendErrors';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import { getBackendUrl } from '@test-support/mocks/shared/features/backend/lib/backendUrl';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import { stubDeviceId } from '@test-support/stubDeviceId';

type Handler = (...args: unknown[]) => void;

type FakeEmitter = {
	handlers: Record<string, Handler[]>;
	on: jest.Mock;
	trigger: (event: string, ...args: unknown[]) => void;
};

type FakeSocket = {
	id: string;
	io: FakeEmitter;
	connected: boolean;
	handlers: Record<string, Handler[]>;
	on: jest.Mock;
	off: jest.Mock;
	emit: jest.Mock;
	connect: jest.Mock;
	disconnect: jest.Mock;
	trigger: (event: string, ...args: unknown[]) => void;
};

function createFakeEmitter(): FakeEmitter {
	const emitter: FakeEmitter = {
		handlers: {},
		on: jest.fn((event: string, handler: Handler) => {
			(emitter.handlers[event] ??= []).push(handler);
			return emitter;
		}),
		trigger: (event, ...args) => {
			for (const handler of emitter.handlers[event] ?? []) handler(...args);
		},
	};
	return emitter;
}

function createFakeSocket(): FakeSocket {
	const socket: FakeSocket = {
		id: 'socket-1',
		io: createFakeEmitter(),
		connected: false,
		handlers: {},
		on: jest.fn((event: string, handler: Handler) => {
			(socket.handlers[event] ??= []).push(handler);
			return socket;
		}),
		off: jest.fn(),
		emit: jest.fn(),
		connect: jest.fn(),
		disconnect: jest.fn(),
		trigger: (event, ...args) => {
			for (const handler of socket.handlers[event] ?? []) handler(...args);
		},
	};
	return socket;
}

const mockDevice = {
	deviceId: 'device-1',
	deviceName: 'Pixel',
	platform: 'android',
	model: 'Pixel 8',
};

const mockAuthState = {
	accessToken: 'token-1' as string | null,
	refreshAccessToken: jest.fn<Promise<boolean>, []>(),
};

jest.mock('socket.io-client', () => ({ io: jest.fn() }));

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);

jest.mock('@/shared/features/backend/lib/backendUrl', () =>
	require('@test-support/mocks/shared/features/backend/lib/backendUrl'),
);

jest.mock('@/shared/features/backend/lib/backendErrors', () =>
	require('@test-support/mocks/shared/features/backend/lib/backendErrors'),
);

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

registerAuthSession({
	store: {
		...createStore<SessionView>(() => ({ user: null, accessToken: null, isAuthenticated: true })),
		getState: () => ({ user: null, accessToken: mockAuthState.accessToken, isAuthenticated: true }),
	},
	isTokenExpiringSoon: () => false,
	refreshAccessToken: () => mockAuthState.refreshAccessToken(),
});

jest.mock('expo-constants', () => ({
	__esModule: true,
	default: { expoConfig: { version: '1.2.3' } },
}));

jest.mock('expo-device', () => ({
	__esModule: true,
	deviceName: 'Pixel',
	modelName: 'Pixel 8',
}));

const ioMock = io as unknown as jest.Mock;

type AuthCallback = (cb: (data: object) => void) => void;

let socket: FakeSocket;

function lastAuthOption(): AuthCallback {
	const options = ioMock.mock.calls[ioMock.mock.calls.length - 1][1] as { auth: AuthCallback };
	return options.auth;
}

function readHandshake(): Promise<object> {
	return new Promise((resolve) => lastAuthOption()(resolve));
}

function flush() {
	return new Promise<void>((resolve) => setImmediate(resolve));
}

beforeEach(() => {
	socketStore.setState({ socket: null, isConnected: false, status: 'idle' });
	jest.clearAllMocks();
	jest.mocked(getBackendUrl).mockReturnValue(API_CONFIG.BASE_URL);
	stubDeviceId(mockDevice.deviceId);
	jest.replaceProperty(Platform, 'OS', 'android');
	mockAuthState.accessToken = 'token-1';
	mockAuthState.refreshAccessToken.mockResolvedValue(true);
	socket = createFakeSocket();
	ioMock.mockReturnValue(socket);
	socketStore.setState({ socket: null, isConnected: false, status: 'idle' });
	socketStore.getState().connect();
});

afterEach(() => {
	jest.restoreAllMocks();
});

describe('socketStore handshake', () => {
	it('sends the store token and the device fields on connect', async () => {
		await expect(readHandshake()).resolves.toStrictEqual({
			token: 'token-1',
			...mockDevice,
			appVersion: '1.2.3',
		});
	});

	it('reads the current token on every (re)connection', async () => {
		await readHandshake();
		mockAuthState.accessToken = 'token-2';

		await expect(readHandshake()).resolves.toMatchObject({ token: 'token-2' });
	});
});

describe('socketStore connect_error', () => {
	it('refreshes the token once and reconnects on INVALID_TOKEN', async () => {
		socket.trigger('connect_error', new Error('INVALID_TOKEN'));
		await flush();

		expect(mockAuthState.refreshAccessToken).toHaveBeenCalledTimes(1);
		expect(socket.connect).toHaveBeenCalledTimes(1);
		expect(socket.disconnect).not.toHaveBeenCalled();
	});

	it('disconnects without retrying when the refresh fails', async () => {
		socketStore.setState({ isConnected: true });
		mockAuthState.refreshAccessToken.mockResolvedValue(false);

		socket.trigger('connect_error', new Error('INVALID_TOKEN'));
		await flush();

		expect(mockAuthState.refreshAccessToken).toHaveBeenCalledTimes(1);
		expect(socket.connect).not.toHaveBeenCalled();
		expect(socket.disconnect).toHaveBeenCalledWith();
		expect(socketStore.getState()).toMatchObject({ socket: null, isConnected: false });
	});

	it('disconnects without a second refresh when still refused after a refresh', async () => {
		socket.trigger('connect_error', new Error('INVALID_TOKEN'));
		await flush();
		socket.trigger('connect_error', new Error('INVALID_TOKEN'));
		await flush();

		expect(mockAuthState.refreshAccessToken).toHaveBeenCalledTimes(1);
		expect(socket.connect).toHaveBeenCalledTimes(1);
		expect(socket.disconnect).toHaveBeenCalledWith();
		expect(socketStore.getState().socket).toBeNull();
		expect(reportBackendError).toHaveBeenCalledWith(
			'error',
			'[Socket] Handshake refused, staying disconnected:',
			'INVALID_TOKEN',
		);
	});

	it.each(['NO_TOKEN', 'INVALID_HANDSHAKE', 'TOO_MANY_ATTEMPTS'])(
		'disconnects without refresh on %s',
		async (code) => {
			socket.trigger('connect_error', new Error(code));
			await flush();

			expect(mockAuthState.refreshAccessToken).not.toHaveBeenCalled();
			expect(socket.connect).not.toHaveBeenCalled();
			expect(socket.disconnect).toHaveBeenCalledWith();
			expect(socketStore.getState().socket).toBeNull();
			expect(reportBackendError).toHaveBeenCalledWith(
				'error',
				'[Socket] Handshake refused, staying disconnected:',
				code,
			);
		},
	);
});

describe('socketStore DEVICE_REGISTRATION_FAILED', () => {
	function refuseDevice() {
		return socket.trigger('connect_error', new Error('DEVICE_REGISTRATION_FAILED'));
	}

	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it('reconnects after the retry delay', () => {
		refuseDevice();

		jest.advanceTimersByTime(DEVICE_RETRY_DELAY_MS - 1);
		expect(socket.connect).not.toHaveBeenCalled();
		jest.advanceTimersByTime(1);
		expect(socket.connect).toHaveBeenCalledTimes(1);
		expect(socket.disconnect).not.toHaveBeenCalled();
		expect(mockAuthState.refreshAccessToken).not.toHaveBeenCalled();
	});

	it(`stops after ${DEVICE_RETRY_MAX} retries and stays disconnected`, () => {
		for (let i = 0; i < DEVICE_RETRY_MAX; i++) {
			refuseDevice();
			jest.advanceTimersByTime(DEVICE_RETRY_DELAY_MS);
		}
		expect(socket.connect).toHaveBeenCalledTimes(DEVICE_RETRY_MAX);

		refuseDevice();
		jest.advanceTimersByTime(DEVICE_RETRY_DELAY_MS);

		expect(socket.connect).toHaveBeenCalledTimes(DEVICE_RETRY_MAX);
		expect(socket.disconnect).toHaveBeenCalledWith();
		expect(socketStore.getState().socket).toBeNull();
		expect(reportBackendError).toHaveBeenCalledWith(
			'error',
			'[Socket] Handshake refused, staying disconnected:',
			'DEVICE_REGISTRATION_FAILED',
		);
	});

	it('resets the retry counter after a successful connect', () => {
		for (let i = 0; i < DEVICE_RETRY_MAX; i++) {
			refuseDevice();
			jest.advanceTimersByTime(DEVICE_RETRY_DELAY_MS);
		}
		socket.trigger('connect');

		refuseDevice();
		jest.advanceTimersByTime(DEVICE_RETRY_DELAY_MS);

		expect(socket.connect).toHaveBeenCalledTimes(DEVICE_RETRY_MAX + 1);
		expect(socket.disconnect).not.toHaveBeenCalled();
	});

	it('does not reconnect a socket the store has replaced', () => {
		refuseDevice();
		socketStore.getState().disconnect();

		jest.advanceTimersByTime(DEVICE_RETRY_DELAY_MS);
		expect(socket.connect).not.toHaveBeenCalled();
	});
});

describe('socketStore backend address', () => {
	function lastUrl() {
		return ioMock.mock.calls[ioMock.mock.calls.length - 1][0];
	}

	it('connects to the current backend address', () => {
		expect(lastUrl()).toBe(API_CONFIG.BASE_URL);
	});

	it('disconnects and reconnects to the new address when a socket exists', () => {
		const oldSocket = socket;
		const newSocket = createFakeSocket();
		ioMock.mockReturnValue(newSocket);

		jest.mocked(getBackendUrl).mockReturnValue('http://192.168.1.20:3000');
		notifyBackendUrlChange('http://192.168.1.20:3000');

		expect(oldSocket.disconnect).toHaveBeenCalledWith();
		expect(ioMock).toHaveBeenCalledTimes(2);
		expect(lastUrl()).toBe('http://192.168.1.20:3000');
		expect(socketStore.getState().socket).toBe(newSocket);
	});

	it('only records the address when no socket exists; the next connect uses it', () => {
		socketStore.getState().disconnect();
		ioMock.mockClear();

		jest.mocked(getBackendUrl).mockReturnValue('http://192.168.1.20:3000');
		notifyBackendUrlChange('http://192.168.1.20:3000');
		expect(ioMock).not.toHaveBeenCalled();

		socketStore.getState().connect();
		expect(lastUrl()).toBe('http://192.168.1.20:3000');
	});
});

describe('socketStore status', () => {
	function status() {
		return socketStore.getState().status;
	}

	it('is connecting until the first connect, then connected', () => {
		expect(status()).toBe('connecting');
		socket.connected = true;
		socket.trigger('connect');
		expect(socketStore.getState()).toMatchObject({ status: 'connected', isConnected: true });
	});

	it('listens to the reconnect events on the Manager, not the socket', () => {
		const managerEvents = socket.io.on.mock.calls.map(([event]) => event);
		const socketEvents = socket.on.mock.calls.map(([event]) => event);
		for (const event of ['reconnect_attempt', 'reconnect_error', 'reconnect_failed']) {
			expect(managerEvents).toContain(event);
			expect(socketEvents).not.toContain(event);
		}
	});

	it('is reconnecting after a lost connection and on each reconnect attempt', () => {
		socket.trigger('connect');
		socket.trigger('disconnect', 'transport close');
		expect(socketStore.getState()).toMatchObject({ status: 'reconnecting', isConnected: false });

		socket.trigger('connect');
		socket.io.trigger('reconnect_attempt', 1);
		expect(status()).toBe('reconnecting');
	});

	it('is failed once the Manager gives up, and back to connected on connect', () => {
		socket.io.trigger('reconnect_attempt', 10);
		socket.io.trigger('reconnect_failed');
		expect(socketStore.getState()).toMatchObject({ status: 'failed', isConnected: false });

		socket.trigger('connect');
		expect(status()).toBe('connected');
	});

	it('is failed when the server closes the socket (no automatic reconnection)', () => {
		socket.trigger('connect');
		socket.trigger('disconnect', 'io server disconnect');
		expect(status()).toBe('failed');
	});

	it('is idle after disconnect()', () => {
		socket.trigger('connect');
		socketStore.getState().disconnect();
		expect(socketStore.getState()).toMatchObject({
			socket: null,
			isConnected: false,
			status: 'idle',
		});
	});

	it('is idle after a handshake refusal', async () => {
		socket.trigger('connect_error', new Error('NO_TOKEN'));
		await flush();
		expect(status()).toBe('idle');
	});

	it('ignores the events of a socket the store has replaced', () => {
		const oldSocket = socket;
		ioMock.mockReturnValue(createFakeSocket());
		socketStore.getState().retry();

		oldSocket.io.trigger('reconnect_failed');
		oldSocket.trigger('connect');
		expect(socketStore.getState()).toMatchObject({
			status: 'reconnecting',
			isConnected: false,
		});
	});
});

describe('socketStore retry', () => {
	it('replaces a socket that gave up with a new connection', () => {
		const oldSocket = socket;
		const newSocket = createFakeSocket();
		ioMock.mockReturnValue(newSocket);
		oldSocket.io.trigger('reconnect_failed');

		socketStore.getState().retry();

		expect(oldSocket.disconnect).toHaveBeenCalledWith();
		expect(ioMock).toHaveBeenCalledTimes(2);
		expect(socketStore.getState()).toMatchObject({ socket: newSocket, status: 'reconnecting' });

		newSocket.trigger('connect');
		expect(socketStore.getState().status).toBe('connected');
	});

	it('keeps a socket that is connected', () => {
		socket.connected = true;
		socket.trigger('connect');

		socketStore.getState().retry();

		expect(ioMock).toHaveBeenCalledTimes(1);
		expect(socketStore.getState().status).toBe('connected');
	});
});

describe('end of session', () => {
	it('closes the socket when the session ends', () => {
		notifySessionEnd();

		expect(socket.disconnect).toHaveBeenCalledWith();
		expect(socketStore.getState()).toMatchObject({ socket: null, status: 'idle' });
	});
});
