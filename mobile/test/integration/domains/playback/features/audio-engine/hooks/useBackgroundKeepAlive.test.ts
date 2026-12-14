import { act, renderHook } from '@testing-library/react-native';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { jsKeepAlive } from '@test-support/mocks/domains/playback/features/audio-engine/lib/jsKeepAlive';
import { useBackgroundKeepAlive } from '@/domains/playback/features/audio-engine/hooks/useBackgroundKeepAlive';

jest.mock('@/domains/playback/features/audio-engine/lib/jsKeepAlive', () =>
	require('@test-support/mocks/domains/playback/features/audio-engine/lib/jsKeepAlive'),
);

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('useBackgroundKeepAlive', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		playerStore.setState({ playbackState: 'idle' });
	});

	it('keeps JS alive from loading through playing, then lets go on pause', () => {
		renderHook(() => useBackgroundKeepAlive());
		expect(jsKeepAlive.start).not.toHaveBeenCalled();

		act(() => playerStore.setState({ playbackState: 'loading' }));
		act(() => playerStore.setState({ playbackState: 'playing' }));
		expect(jsKeepAlive.start).toHaveBeenCalledTimes(1);
		expect(jsKeepAlive.stop).not.toHaveBeenCalled();

		act(() => playerStore.setState({ playbackState: 'paused' }));
		expect(jsKeepAlive.stop).toHaveBeenCalledTimes(1);
	});

	it('lets go when the player unmounts while playing', () => {
		playerStore.setState({ playbackState: 'playing' });
		const { unmount } = renderHook(() => useBackgroundKeepAlive());
		unmount();
		expect(jsKeepAlive.start).toHaveBeenCalledTimes(1);
		expect(jsKeepAlive.stop).toHaveBeenCalledTimes(1);
	});
});
