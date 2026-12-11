import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LibraryContainer } from '@/domains/playlists/domains/browse/features/library/components/LibraryContainer';
import { resetBackendUrl } from '@/shared/features/backend/lib/backendUrl';
import { showError } from '@test-support/mocks/shared/features/theme/lib/toast';
import { logger } from '@/shared/features/logging/logger';
import type {
	Playlist,
	PlaylistStackParamList,
} from '@/domains/playlists/shared/features/playlist/playlistTypes';
import { renderWithClient } from '@test-support/renderWithClient';
import { mockFetchRoutes } from '@test-support/mockFetchRoutes';
import { fail, ok } from '@test-support/fetchResponses';
import { signIn } from '@test-support/signIn';
import { noop } from '@test-support/noop';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/shared/features/backend/deviceService', () => ({ getAppVersion: () => '1.2.3' }));
jest.mock('socket.io-client', () => ({ io: jest.fn() }));
jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);
let mockFocus: () => void = noop;
jest.mock('@react-navigation/native', () => {
	const { useEffect } = jest.requireActual('react');
	return {
		useFocusEffect: (effect: () => void) => {
			mockFocus = effect;
			useEffect(effect, [effect]);
		},
	};
});
jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);

type Props = NativeStackScreenProps<PlaylistStackParamList, 'Playlists'>;

function playlist(id: string, overrides: Partial<Playlist> = {}): Playlist {
	return {
		id,
		name: id,
		ownerId: 'me',
		collaboratorIds: [],
		viewerIds: [],
		trackCount: 1,
		visibility: 'public',
		editMode: 'open',
		createdAt: '',
		updatedAt: '',
		...overrides,
	};
}

const navigation = { navigate: jest.fn(), setOptions: jest.fn() };
let routes: ReturnType<typeof mockFetchRoutes>;
let clear: () => void = noop;

function renderLibrary() {
	const view = renderWithClient(
		<LibraryContainer
			onPlaylistActions={() => undefined}
			route={{ key: 'k', name: 'Playlists' } as Props['route']}
			navigation={navigation as unknown as Props['navigation']}
		/>,
	);
	clear = () => view.client.clear();
	return view;
}

async function renderScreen() {
	renderLibrary();
	await screen.findByLabelText('Vos playlists');
	await act(async () => {});
}

beforeEach(async () => {
	jest.clearAllMocks();
	jest.spyOn(logger, 'error').mockImplementation(() => undefined);
	await resetBackendUrl();
	signIn('me');
	routes = mockFetchRoutes({
		'GET /api/playlists': ok({
			playlists: [
				playlist('Mine'),
				playlist('Shared', { ownerId: 'bob', visibility: 'private', viewerIds: ['me'] }),
			],
		}),
	});
});

afterEach(() => {
	clear();
	jest.restoreAllMocks();
});

describe('LibraryContainer', () => {
	it('shows a skeleton until my playlists answer', () => {
		routes.routes['GET /api/playlists'] = () => new Promise(() => undefined);
		renderLibrary();
		expect(screen.getAllByTestId('skeleton-list').length).toBeGreaterThan(0);
	});

	it('shows only my playlists: the ones I own and the ones shared with me', async () => {
		await renderScreen();
		expect(screen.getByText('Mine')).toBeTruthy();
		expect(screen.getByLabelText('Partagées avec vous')).toBeTruthy();
		expect(screen.getByText('Shared')).toBeTruthy();
		expect(routes.calls()).toStrictEqual(['GET /api/playlists']);
	});

	it('opens a playlist and creates one from the header', async () => {
		await renderScreen();
		fireEvent.press(screen.getByText('Mine'));
		expect(navigation.navigate).toHaveBeenCalledWith('PlaylistDetail', { id: 'Mine' });

		const options = navigation.setOptions.mock.calls.at(-1)?.[0] as {
			headerRight: () => React.ReactElement;
		};
		fireEvent.press(render(options.headerRight()).getByLabelText('Créer une playlist'));
		expect(navigation.navigate).toHaveBeenCalledWith('CreatePlaylist');
	});

	it('offers to create a first playlist and hides the empty shared section', async () => {
		routes.routes['GET /api/playlists'] = ok({ playlists: [] });
		await renderScreen();
		expect(screen.queryByLabelText('Partagées avec vous')).toBeNull();
		fireEvent.press(screen.getByText('Créer une playlist'));
		expect(navigation.navigate).toHaveBeenCalledWith('CreatePlaylist');
	});

	it('reloads on focus, and toasts a failed pull to refresh', async () => {
		await renderScreen();
		const before = routes.calls().length;
		await act(async () => mockFocus());
		expect(routes.calls().length).toBeGreaterThan(before);

		routes.routes['GET /api/playlists'] = fail(500, 'INTERNAL');
		const refresh = screen.UNSAFE_getByProps({ refreshing: false }).props.onRefresh;
		await act(async () => refresh());
		expect(showError).toHaveBeenCalledTimes(1);
		expect(screen.getByText('Mine')).toBeTruthy();
	});
});
