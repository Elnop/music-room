const DEVICE_ID_KEY = '@zumik_device_id';

export function stubDeviceId(stored: string | Error) {
	const storage = jest.requireMock<{ getItem: jest.Mock<Promise<string | null>, [string]> }>(
		'@react-native-async-storage/async-storage',
	);
	storage.getItem.mockImplementation(async (key) => {
		if (key !== DEVICE_ID_KEY) return null;
		if (stored instanceof Error) throw stored;
		return stored;
	});
}
