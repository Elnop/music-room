import { resetBackendUrl } from '@/shared/features/backend/lib/backendUrl';
import { mockFetchRoutes } from '@test-support/mockFetchRoutes';
import { fail, ok } from '@test-support/fetchResponses';
import { signIn } from '@test-support/signIn';
import {
	geocodeAddress,
	placeName,
} from '@/domains/events/shared/features/location/lib/geocoder.web';

jest.mock('@/shared/features/backend/lib/authSession', () =>
	require('@test-support/mocks/shared/features/backend/lib/authSession'),
);
jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/shared/features/backend/deviceService', () => ({ getAppVersion: () => '1.2.3' }));

const ADDRESS = '96 bd Bessières, 75017 Paris';
const ROUTE = `GET /api/events/geocode?q=${encodeURIComponent(ADDRESS)}`;

beforeEach(async () => {
	await resetBackendUrl();
	signIn('me');
});

describe('geocoder (web)', () => {
	it('asks the backend with the typed address only', async () => {
		const { calls } = mockFetchRoutes({
			[ROUTE]: ok({ location: { latitude: 48.9, longitude: 2.3, displayName: 'Paris' } }),
		});

		await expect(geocodeAddress(ADDRESS)).resolves.toStrictEqual({
			latitude: 48.9,
			longitude: 2.3,
		});
		expect(calls()).toStrictEqual([ROUTE]);
	});

	it('answers null when the backend finds nothing', async () => {
		mockFetchRoutes({ [ROUTE]: ok({ location: null }) });
		await expect(geocodeAddress(ADDRESS)).resolves.toBeNull();
	});

	it('rejects when the geocoder is unavailable', async () => {
		mockFetchRoutes({ [ROUTE]: fail(502, 'GEOCODER_UNAVAILABLE') });
		await expect(geocodeAddress(ADDRESS)).rejects.toMatchObject({ code: 'GEOCODER_UNAVAILABLE' });
	});

	it('never names a position, which would send it to the server', async () => {
		const { fetchMock } = mockFetchRoutes({});
		await expect(placeName({ latitude: 48.9, longitude: 2.3 })).resolves.toBeNull();
		expect(fetchMock).not.toHaveBeenCalled();
	});
});
