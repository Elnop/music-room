export function restoreAsyncStorageImplementations() {
	const mocked = jest.requireMock<Record<string, jest.Mock<unknown, never[]>>>(
		'@react-native-async-storage/async-storage',
	);
	let fresh: Record<string, unknown> = mocked;
	jest.isolateModules(() => {
		fresh = jest.requireActual<Record<string, unknown>>(
			'@react-native-async-storage/async-storage/jest/async-storage-mock',
		);
	});
	for (const [name, implementation] of Object.entries(fresh)) {
		if (typeof implementation === 'function') {
			mocked[name]?.mockImplementation(implementation as (...args: never[]) => unknown);
		}
	}
}
