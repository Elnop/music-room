import { renderHook } from '@testing-library/react-native';
import { useNowPlayingPanelState } from '@test-support/mocks/domains/playback/shared/features/panel/useNowPlayingPanelState';
import { useIsPanelOpen } from '@/domains/playback/features/now-playing-panel/hooks/useIsPanelOpen';

type PanelState = Parameters<Parameters<typeof useNowPlayingPanelState>[0]>[0];

const mockPanelState = { isOpen: false };

jest.mock('@/domains/playback/shared/features/panel/useNowPlayingPanelState', () =>
	require('@test-support/mocks/domains/playback/shared/features/panel/useNowPlayingPanelState'),
);

describe('useIsPanelOpen', () => {
	beforeEach(() => {
		jest
			.mocked(useNowPlayingPanelState)
			.mockImplementation((selector) => selector(mockPanelState as PanelState));
	});

	it('reads whether the now playing panel is open', () => {
		mockPanelState.isOpen = false;
		expect(renderHook(() => useIsPanelOpen()).result.current).toBe(false);

		mockPanelState.isOpen = true;
		expect(renderHook(() => useIsPanelOpen()).result.current).toBe(true);
	});
});
