import { render, screen } from '@testing-library/react-native';
import { EventOrganizerActions } from '@/domains/events/features/detail/components/presenters/EventOrganizerActions';
import type {
	BeaconBroadcast,
	EventDetailScreen,
} from '@/domains/events/features/detail/eventDetailTypes';
import { noop } from '@test-support/noop';
import * as platformConfig from '@test-support/mocks/shared/features/platform/platformConfig';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/platform/platformConfig', () =>
	require('@test-support/mocks/shared/features/platform/platformConfig'),
);
jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(() => {
	provideTheme();
	jest.replaceProperty(platformConfig, 'BEACON_BROADCAST_AVAILABLE', false);
});

afterEach(() => jest.restoreAllMocks());

const screenState: EventDetailScreen = {
	event: undefined,
	isLoading: false,
	failed: false,
	isOrganizer: true,
	isDeleting: false,
	openPlaylist: noop,
	edit: noop,
	remove: noop,
};

const beacon: BeaconBroadcast = { available: true, active: false, starting: false, toggle: noop };

describe('EventOrganizerActions (web)', () => {
	it('explains in a browser that the beacon is broadcast from the Android app', () => {
		render(<EventOrganizerActions screen={screenState} beacon={beacon} />);

		expect(screen.getByText(/Disponible depuis l'app Android/u)).toBeTruthy();
		expect(screen.queryByLabelText('Diffuser la balise')).toBeNull();
		expect(screen.getByText('Modifier')).toBeTruthy();
	});
});
