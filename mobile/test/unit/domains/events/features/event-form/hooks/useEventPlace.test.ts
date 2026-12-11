import type * as ReactNative from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { showError } from '@test-support/mocks/shared/features/theme/lib/toast';
import {
	geocodeAddress,
	placeName,
} from '@test-support/mocks/domains/events/shared/features/location/lib/geocoder';
import { noop } from '@test-support/noop';
import { useEventPlace } from '@/domains/events/features/event-form/hooks/useEventPlace';

jest.mock('@/shared/features/theme/lib/toast', () =>
	require('@test-support/mocks/shared/features/theme/lib/toast'),
);
jest.mock('expo-location', () => ({
	Accuracy: { Balanced: 3 },
	requestForegroundPermissionsAsync: jest.fn(),
	getCurrentPositionAsync: jest.fn(),
	reverseGeocodeAsync: jest.fn(),
	geocodeAsync: jest.fn(),
}));
jest.mock('@/domains/events/shared/features/location/lib/geocoder', () =>
	require('@test-support/mocks/domains/events/shared/features/location/lib/geocoder'),
);
jest.mock('react-native', () => {
	const reactNative = jest.requireActual<typeof ReactNative>('react-native');
	Object.defineProperty(reactNative.Platform, 'OS', { value: 'web', configurable: true });
	return reactNative;
});

const location = jest.mocked(Location);
const lookup = jest.mocked(geocodeAddress);
const setAddress = jest.fn();

function renderPlace() {
	return renderHook(() => useEventPlace(undefined, setAddress)).result;
}

beforeEach(() => {
	jest.clearAllMocks();
	jest.spyOn(console, 'warn').mockImplementation(noop);
	jest.mocked(placeName).mockResolvedValue(null);
	location.requestForegroundPermissionsAsync.mockResolvedValue({
		status: 'granted',
	} as Location.LocationPermissionResponse);
});

afterEach(() => {
	jest.restoreAllMocks();
});

describe('useEventPlace (web)', () => {
	it('geocodes a typed address through the backend, without asking for the position', async () => {
		lookup.mockResolvedValue({ latitude: 45.7, longitude: 4.8 });
		const place = renderPlace();

		await expect(place.current.resolve('1 place Bellecour, Lyon')).resolves.toStrictEqual({
			latitude: 45.7,
			longitude: 4.8,
		});
		expect(lookup).toHaveBeenCalledWith('1 place Bellecour, Lyon');
		expect(location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
	});

	it('says when no place matches', async () => {
		lookup.mockResolvedValue(null);
		await expect(renderPlace().current.resolve('Nowhere')).resolves.toBeNull();
		expect(showError).toHaveBeenCalledWith(expect.stringContaining('Adresse introuvable'));
	});

	it('says when the lookup fails', async () => {
		lookup.mockRejectedValue(new Error('502'));
		await expect(renderPlace().current.resolve('Paris')).resolves.toBeNull();
		expect(showError).toHaveBeenCalledWith("Impossible de situer l'adresse pour le moment");
	});

	it('fills the browser position as coordinates, sending it nowhere', async () => {
		location.getCurrentPositionAsync.mockResolvedValue({
			coords: { latitude: 48.89664, longitude: 2.31836 },
		} as Location.LocationObject);
		const place = renderPlace();

		await act(async () => place.current.locateHere());

		expect(setAddress).toHaveBeenCalledWith('48.89664, 2.31836');
		expect(lookup).not.toHaveBeenCalled();
		await expect(place.current.resolve('48.89664, 2.31836')).resolves.toStrictEqual({
			latitude: 48.89664,
			longitude: 2.31836,
		});
	});

	it('explains a refused browser position', async () => {
		location.requestForegroundPermissionsAsync.mockResolvedValue({
			status: 'denied',
		} as Location.LocationPermissionResponse);
		const place = renderPlace();

		await act(async () => place.current.locateHere());

		expect(showError).toHaveBeenCalledWith(
			expect.stringContaining('Autorisez la localisation pour utiliser votre position'),
		);
		expect(location.getCurrentPositionAsync).not.toHaveBeenCalled();
		expect(setAddress).not.toHaveBeenCalled();
	});
});
