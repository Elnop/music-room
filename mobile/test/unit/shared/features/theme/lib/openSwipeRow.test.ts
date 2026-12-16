import { jest } from '@jest/globals';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import {
	closeOpenRow,
	closeOpenRowUnlessTouched,
	markRowClosed,
	markRowOpen,
	markRowTouched,
} from '@/shared/features/theme/lib/openSwipeRow';
import type { SwipeRowRef } from '@/shared/features/theme/types/swipeRowTypes';

function createRow() {
	const close = jest.fn<SwipeableMethods['close']>();
	const row: SwipeRowRef = { current: { close } as unknown as SwipeableMethods };
	return { row, close };
}

describe('openSwipeRow', () => {
	afterEach(() => {
		closeOpenRow();
		closeOpenRowUnlessTouched();
	});

	it('closes the previously open row when another one opens', () => {
		const first = createRow();
		const second = createRow();

		markRowOpen(first.row);
		markRowOpen(second.row);

		expect(first.close).toHaveBeenCalledTimes(1);
		expect(second.close).not.toHaveBeenCalled();
		markRowClosed(second.row);
	});

	it('does not close a row that reopens itself', () => {
		const first = createRow();

		markRowOpen(first.row);
		markRowOpen(first.row);

		expect(first.close).not.toHaveBeenCalled();
		markRowClosed(first.row);
	});

	it('closes the open row when scrolling starts', () => {
		const first = createRow();
		markRowOpen(first.row);

		closeOpenRow();

		expect(first.close).toHaveBeenCalledTimes(1);
		markRowClosed(first.row);
	});

	it('closes the open row on a touch outside of it', () => {
		const first = createRow();
		markRowOpen(first.row);

		closeOpenRowUnlessTouched();

		expect(first.close).toHaveBeenCalledTimes(1);
		markRowClosed(first.row);
	});

	it('closes the open row on a touch of another row', () => {
		const first = createRow();
		const second = createRow();
		markRowOpen(first.row);

		markRowTouched(second.row);
		closeOpenRowUnlessTouched();

		expect(first.close).toHaveBeenCalledTimes(1);
		markRowClosed(first.row);
	});

	it('keeps the open row when the touch lands on it', () => {
		const first = createRow();
		markRowOpen(first.row);

		markRowTouched(first.row);
		closeOpenRowUnlessTouched();

		expect(first.close).not.toHaveBeenCalled();
		markRowClosed(first.row);
	});

	it('forgets a row once it is closed', () => {
		const first = createRow();
		markRowOpen(first.row);
		markRowClosed(first.row);

		closeOpenRowUnlessTouched();
		closeOpenRow();

		expect(first.close).not.toHaveBeenCalled();
	});
});
