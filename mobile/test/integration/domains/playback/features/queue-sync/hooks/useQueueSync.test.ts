import { renderHook } from '@testing-library/react-native';
import { createStore } from 'zustand';
import { useQueueSync } from '@/domains/playback/features/queue-sync/hooks/useQueueSync';
import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';
import { connectStore } from '@/domains/playback/shared/features/player/stores/connectStore';
import { registerAuthSession } from '@test-support/mocks/shared/features/backend/lib/authSession';
import { useSocketState } from '@test-support/mocks/shared/features/backend/hooks/useSocketState';
import type { SocketState } from '@/shared/features/backend/types/socketTypes';
import type { SessionView } from '@/shared/features/backend/types/sessionTypes';
import type { QueueState } from '@/domains/playback/shared/features/player/types/queueTypes';
import type { UserProfile } from '@/shared/features/users/userTypes';

const mockSocket = {
	connected: true,
	on: jest.fn(),
	off: jest.fn(),
	emit: jest.fn(),
};

const mockSocketState = { socket: mockSocket, isConnected: true };
const mockQueueState = {
	load: jest.fn(),
	applyState: jest.fn(),
	reset: jest.fn(),
};

type Target = { kind: 'local' } | { kind: 'remote'; ownerId: string; deviceId: string };

function setTarget(target: Target) {
	connectStore.setState({ target });
}

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/shared/features/backend/hooks/useSocketState', () =>
	require('@test-support/mocks/shared/features/backend/hooks/useSocketState'),
);
jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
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

function stateFor(ownerId: string): QueueState {
	return { ownerId, currentItemId: null } as unknown as QueueState;
}

function setup() {
	renderHook(() => useQueueSync());
	const call = mockSocket.on.mock.calls.find(([event]) => event === 'queue:updated');
	return call?.[1] as (state: QueueState) => void;
}

const initialQueueState = queueStore.getState();

beforeEach(() => {
	jest.clearAllMocks();
	jest
		.mocked(useSocketState)
		.mockImplementation(<T>(selector: (state: SocketState) => T) =>
			selector(mockSocketState as unknown as SocketState),
		);
	queueStore.setState({ ...initialQueueState, ...mockQueueState }, true);
	setTarget({ kind: 'local' });
	testSessionStore.setState({ user: { id: 'me' } as UserProfile, isAuthenticated: true });
});

afterEach(() => {
	queueStore.setState(initialQueueState, true);
});

describe('useQueueSync queue:updated', () => {
	it('applies a state owned by the signed-in user', () => {
		const handler = setup();
		const state = stateFor('me');
		handler(state);
		expect(mockQueueState.applyState).toHaveBeenCalledWith(state);
	});

	it("ignores a state for another owner (a friend's queue seen as delegate)", () => {
		const handler = setup();
		handler(stateFor('friend'));
		expect(mockQueueState.applyState).not.toHaveBeenCalled();
	});

	it('applies the queue of the owner whose device the phone drives', () => {
		const handler = setup();
		setTarget({ kind: 'remote', ownerId: 'friend', deviceId: 'tablet' });
		const state = stateFor('friend');
		handler(state);
		handler(stateFor('stranger'));
		expect(mockQueueState.applyState).toHaveBeenCalledTimes(1);
		expect(mockQueueState.applyState).toHaveBeenCalledWith(state);
	});
});

describe('useQueueSync reconnect', () => {
	afterEach(() => {
		mockSocketState.isConnected = true;
	});

	it('loads on mount only, then reloads my queue on a reconnect', () => {
		const { rerender } = renderHook(() => useQueueSync());
		expect(mockQueueState.load).toHaveBeenCalledTimes(1);

		mockSocketState.isConnected = false;
		rerender({});
		expect(mockQueueState.load).toHaveBeenCalledTimes(1);

		mockSocketState.isConnected = true;
		rerender({});
		expect(mockQueueState.load).toHaveBeenCalledTimes(2);
		expect(mockQueueState.load).toHaveBeenLastCalledWith();
	});

	it("also reloads the remote owner's queue on a reconnect", () => {
		setTarget({ kind: 'remote', ownerId: 'friend', deviceId: 'tablet' });
		const { rerender } = renderHook(() => useQueueSync());

		mockSocketState.isConnected = false;
		rerender({});
		mockSocketState.isConnected = true;
		rerender({});

		expect(mockQueueState.load).toHaveBeenCalledWith('friend');
	});
});
