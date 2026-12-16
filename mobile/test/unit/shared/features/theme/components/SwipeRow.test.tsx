import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { SwipeRow } from '@/shared/features/theme/components/SwipeRow';
import { swipeableMethods } from '@test-support/swipeableMethods';
import { OpenSwipeable as mockOpenSwipeable } from '@test-support/fixtures/OpenSwipeable';
import {
	markRowClosed,
	markRowOpen,
	markRowTouched,
} from '@test-support/mocks/shared/features/theme/lib/openSwipeRow';

jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => ({
	__esModule: true,
	default: (props: ComponentProps<typeof mockOpenSwipeable>) => mockOpenSwipeable(props),
}));

jest.mock('@/shared/features/theme/lib/openSwipeRow', () =>
	require('@test-support/mocks/shared/features/theme/lib/openSwipeRow'),
);

function renderRow() {
	const swipeableRef = { current: null };
	const view = render(
		<SwipeRow swipeableRef={swipeableRef}>
			<View testID="content" />
		</SwipeRow>,
	);
	return { ...view, swipeableRef, swipeable: screen.UNSAFE_getByType(ReanimatedSwipeable) };
}

describe('SwipeRow', () => {
	beforeEach(() => jest.clearAllMocks());

	it('exposes its swipeable methods through the given ref', () => {
		const { swipeableRef } = renderRow();

		expect(swipeableRef.current).toBe(swipeableMethods);
	});

	it('registers the row as open when it is about to open', () => {
		const { swipeable, swipeableRef } = renderRow();

		act(() => swipeable.props['onSwipeableWillOpen']());

		expect(markRowOpen).toHaveBeenCalledWith(swipeableRef);
	});

	it('forgets the row when it closes', () => {
		const { swipeable, swipeableRef } = renderRow();

		act(() => swipeable.props['onSwipeableClose']());

		expect(markRowClosed).toHaveBeenCalledWith(swipeableRef);
	});

	it('forgets the row when it unmounts', () => {
		const { unmount, swipeableRef } = renderRow();

		unmount();

		expect(markRowClosed).toHaveBeenCalledWith(swipeableRef);
	});

	it('marks the row as touched when a touch starts on it', () => {
		const { swipeableRef } = renderRow();

		fireEvent(screen.getByTestId('content'), 'touchStart');

		expect(markRowTouched).toHaveBeenCalledWith(swipeableRef);
	});
});
