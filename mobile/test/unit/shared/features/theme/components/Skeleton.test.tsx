import { AccessibilityInfo, Animated } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';
import {
	SkeletonBlock,
	SkeletonList,
	TrackRowSkeleton,
} from '@/shared/features/theme/components/Skeleton';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

function mockReduceMotion(enabled: boolean) {
	jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(enabled);
}

afterEach(() => {
	jest.restoreAllMocks();
});

describe('SkeletonList', () => {
	it('renders the requested number of rows', async () => {
		mockReduceMotion(false);
		render(<SkeletonList count={4} row={TrackRowSkeleton} />);
		await act(async () => {});
		expect(screen.getAllByTestId('skeleton-block', { includeHiddenElements: true })).toHaveLength(
			12,
		);
	});

	it('announces « Chargement » once for the whole list', async () => {
		mockReduceMotion(false);
		render(<SkeletonList count={3} row={TrackRowSkeleton} />);
		await act(async () => {});
		const announcements = screen.getAllByLabelText('Chargement');
		expect(announcements).toHaveLength(1);
		expect(announcements[0].props['accessibilityRole']).toBe('progressbar');
		expect(announcements[0].props['accessibilityState']).toStrictEqual({ busy: true });
	});

	it('hides every block from screen readers', async () => {
		mockReduceMotion(false);
		render(<SkeletonList count={2} row={TrackRowSkeleton} />);
		await act(async () => {});
		expect(screen.queryAllByTestId('skeleton-block')).toHaveLength(0);
		for (const block of screen.getAllByTestId('skeleton-block', { includeHiddenElements: true })) {
			expect(block.props['accessibilityElementsHidden']).toBe(true);
			expect(block.props['importantForAccessibility']).toBe('no-hide-descendants');
		}
	});
});

describe('SkeletonBlock', () => {
	it('pulses when reduce motion is off', async () => {
		mockReduceMotion(false);
		const loop = jest.spyOn(Animated, 'loop');
		render(<SkeletonBlock />);
		await act(async () => {});
		expect(loop).toHaveBeenCalledWith(expect.any(Object));
	});

	it('stays static when reduce motion is on', async () => {
		mockReduceMotion(true);
		const loop = jest.spyOn(Animated, 'loop');
		render(<SkeletonBlock />);
		await act(async () => {});
		expect(loop).not.toHaveBeenCalled();
	});
});
