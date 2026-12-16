import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { AppProvidersContainer } from '@/features/shell/components/orchestrators/AppProvidersContainer';
import { createTestQueryClient } from '@test-support/createTestQueryClient';
import { AppProvidersProbe as Probe } from '@test-support/AppProvidersProbe';
import { readCachedEntry, seedCachedEntry } from '@test-support/cachedEntry';
import { onSessionEnd } from '@test-support/mocks/shared/features/backend/lib/sessionEnd';

jest.mock('@/shared/features/backend/lib/sessionEnd', () =>
	require('@test-support/mocks/shared/features/backend/lib/sessionEnd'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-gesture-handler', () => ({
	...jest.requireActual('react-native-gesture-handler'),
	GestureHandlerRootView: jest.requireActual('react-native').View,
}));
jest.mock('react-native-safe-area-context', () => ({
	SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
}));

const sessionEndListeners = new Set<() => void>();

function endSession() {
	for (const listener of sessionEndListeners) listener();
}

beforeEach(() => {
	sessionEndListeners.clear();
	jest.mocked(onSessionEnd).mockImplementation((listener) => {
		sessionEndListeners.add(listener);
		return () => sessionEndListeners.delete(listener);
	});
});

describe('AppProvidersContainer', () => {
	it('gives its children the query client and the theme', () => {
		const client = createTestQueryClient();
		const onClient = jest.fn();

		render(
			<AppProvidersContainer queryClient={client}>
				<Probe onClient={onClient} />
			</AppProvidersContainer>,
		);

		expect(onClient).toHaveBeenCalledWith(client);
		expect(screen.getByTestId('theme-original')).toBeTruthy();
		client.clear();
	});

	it('creates its own query client when none is given', () => {
		const onClient = jest.fn();

		render(
			<AppProvidersContainer>
				<Probe onClient={onClient} />
			</AppProvidersContainer>,
		);

		expect(onClient.mock.calls[0][0]).toBeDefined();
	});

	it('clears the whole query cache when the session ends', () => {
		const client = createTestQueryClient();
		seedCachedEntry(client, [{ id: 'p1' }]);
		const { unmount } = render(
			<AppProvidersContainer queryClient={client}>
				<Probe onClient={jest.fn()} />
			</AppProvidersContainer>,
		);

		endSession();
		expect(readCachedEntry(client)).toBeUndefined();

		seedCachedEntry(client, [{ id: 'p2' }]);
		unmount();
		endSession();
		expect(readCachedEntry(client)).toStrictEqual([{ id: 'p2' }]);
		client.clear();
	});
});
