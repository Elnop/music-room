import { createTestQueryClient } from '@test-support/createTestQueryClient';
import { queryKeys } from '@/shared/features/query-keys/queryKeys';
import type { MusicEvent } from '@/domains/events/shared/features/event-types/eventTypes';
import { musicEvent } from '@test-support/musicEvent';
import { EVENT_SOCKET_RULES } from '@/domains/events/features/events-sync/eventSocketConfig';

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/shared/features/backend/deviceService', () => ({ getAppVersion: () => '1.2.3' }));

const client = createTestQueryClient();

function emit(event: string, payload: unknown) {
	for (const rule of EVENT_SOCKET_RULES.filter((current) => current.event === event)) {
		rule.apply(client, payload);
	}
}
function shown() {
	return client.getQueryData<MusicEvent[]>(queryKeys.events.list())?.map((event) => event.name);
}

beforeEach(() => {
	client.clear();
	client.setQueryData<MusicEvent[]>(queryKeys.events.list(), [musicEvent()]);
});

afterAll(() => client.clear());

describe('EVENT_SOCKET_RULES', () => {
	it('adds an event created on another phone, without a refetch', () => {
		emit('event:created', musicEvent({ id: 'e2', name: 'Bar' }));
		expect(shown()).toStrictEqual(['Rooftop', 'Bar']);
	});

	it('updates the list and the detail', () => {
		client.setQueryData(queryKeys.events.detail('e1'), musicEvent());
		emit('event:updated', musicEvent({ name: 'Renamed' }));
		expect(shown()).toStrictEqual(['Renamed']);
		expect(client.getQueryData<MusicEvent>(queryKeys.events.detail('e1'))?.name).toBe('Renamed');
	});

	it('removes a deleted event', () => {
		emit('event:deleted', { eventId: 'e1' });
		expect(shown()).toStrictEqual([]);
	});
});
