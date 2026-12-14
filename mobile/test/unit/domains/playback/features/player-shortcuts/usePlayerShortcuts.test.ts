import { renderHook } from '@testing-library/react-native';
import { usePlaybackControls } from '@test-support/mocks/domains/playback/shared/features/player/hooks/usePlaybackControls';
import { usePlayerShortcuts } from '@/domains/playback/features/player-shortcuts/usePlayerShortcuts';

const mockControls = {
	sliderDisabled: false,
	playDisabled: false,
	handlePlayPause: jest.fn(),
	handleSliderAction: jest.fn(),
	handlePrevious: jest.fn(),
	handleNext: jest.fn(),
};

jest.mock('@/domains/playback/shared/features/player/hooks/usePlaybackControls', () =>
	require('@test-support/mocks/domains/playback/shared/features/player/hooks/usePlaybackControls'),
);

function run(key: string, shift?: boolean) {
	const { result } = renderHook(() => usePlayerShortcuts());
	const shortcut = result.current.find((item) => item.key === key && item.shift === shift);
	shortcut?.run();
}

describe('usePlayerShortcuts', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		jest
			.mocked(usePlaybackControls)
			.mockReturnValue(mockControls as unknown as ReturnType<typeof usePlaybackControls>);
		mockControls.sliderDisabled = false;
		mockControls.playDisabled = false;
	});

	it('maps the arrows to a step and Shift and the arrows to the next or previous track', () => {
		run('ArrowLeft', false);
		run('ArrowRight', false);
		run('ArrowLeft', true);
		run('ArrowRight', true);

		expect(mockControls.handleSliderAction.mock.calls).toStrictEqual([
			['decrement'],
			['increment'],
		]);
		expect(mockControls.handlePrevious).toHaveBeenCalledTimes(1);
		expect(mockControls.handleNext).toHaveBeenCalledTimes(1);
	});

	it('never seeks while the slider is disabled, as for a remote device', () => {
		mockControls.sliderDisabled = true;
		run('ArrowRight', false);
		expect(mockControls.handleSliderAction).not.toHaveBeenCalled();
	});

	it('toggles playback with Space only when the play button could', () => {
		run(' ');
		mockControls.playDisabled = true;
		run(' ');
		expect(mockControls.handlePlayPause).toHaveBeenCalledTimes(1);
	});
});
