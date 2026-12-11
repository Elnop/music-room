import { renderHook } from '@testing-library/react-native';
import { useIsPanelOpen } from '@/domains/playback/features/now-playing-panel/hooks/useIsPanelOpen';

const mockPanelState = { isOpen: false };

jest.mock('@/domains/playback/shared/features/panel/useNowPlayingPanelState', () => ({
	useNowPlayingPanelState: (selector: (state: typeof mockPanelState) => unknown) =>
		selector(mockPanelState),
}));

describe('useIsPanelOpen', () => {
	it('reads whether the now playing panel is open', () => {
		mockPanelState.isOpen = false;
		expect(renderHook(() => useIsPanelOpen()).result.current).toBe(false);

		mockPanelState.isOpen = true;
		expect(renderHook(() => useIsPanelOpen()).result.current).toBe(true);
	});
});
