import { AccessibilityInfo, AppState } from 'react-native';
import { abortPendingFetches } from '@test-support/mockFetchRoutes';

const nativeComponentRegistry = jest.requireMock<{
	get: jest.Mock;
	getWithFallback_DEPRECATED: jest.Mock;
}>('react-native/Libraries/NativeComponent/NativeComponentRegistry');
const mockNativeComponent = jest.requireActual<{ default: (name: string) => unknown }>(
	'react-native/jest/mockNativeComponent',
).default;

beforeEach(() => {
	nativeComponentRegistry.get.mockImplementation((name: string) => mockNativeComponent(name));
	nativeComponentRegistry.getWithFallback_DEPRECATED.mockImplementation((name: string) =>
		mockNativeComponent(name),
	);
	jest.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(false);
	jest.mocked(AppState.addEventListener).mockReturnValue({ remove: () => {} });
	jest.mocked(AccessibilityInfo.addEventListener).mockReturnValue({ remove: () => {} });
});

afterEach(() => {
	abortPendingFetches();
});
