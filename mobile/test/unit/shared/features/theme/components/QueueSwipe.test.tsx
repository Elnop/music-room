import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { QueueSwipe } from '@/shared/features/theme/components/QueueSwipe';
import { provideTheme } from '@test-support/provideTheme';
import { swipeableMethods } from '@test-support/swipeableMethods';
import { OpenSwipeable as mockOpenSwipeable } from '@test-support/fixtures/OpenSwipeable';

jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => ({
	__esModule: true,
	default: (props: ComponentProps<typeof mockOpenSwipeable>) => mockOpenSwipeable(props),
}));

jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

describe('QueueSwipe', () => {
	it('adds to the queue and closes the row when the left actions open', () => {
		const onAddToQueue = jest.fn();
		render(
			<QueueSwipe onAddToQueue={onAddToQueue}>
				<View accessibilityLabel="row" />
			</QueueSwipe>,
		);
		const swipeable = screen.UNSAFE_getByType(ReanimatedSwipeable);

		act(() => swipeable.props['onSwipeableOpen']('right'));

		expect(onAddToQueue).toHaveBeenCalledTimes(1);
		expect(swipeableMethods.close).toHaveBeenCalledTimes(1);
	});

	it('keeps the row open on the delete action when the right actions open', () => {
		const onAddToQueue = jest.fn();
		render(
			<QueueSwipe
				onAddToQueue={onAddToQueue}
				rightActions={<View accessibilityLabel="Supprimer" />}
			>
				<View accessibilityLabel="row" />
			</QueueSwipe>,
		);
		const swipeable = screen.UNSAFE_getByType(ReanimatedSwipeable);

		act(() => swipeable.props['onSwipeableOpen']('left'));

		expect(onAddToQueue).not.toHaveBeenCalled();
		expect(swipeableMethods.close).not.toHaveBeenCalled();
		expect(screen.getByLabelText('Supprimer')).toBeTruthy();
	});
});
