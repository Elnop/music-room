import type { SwipeRowRef } from '@/shared/features/theme/types/swipeRowTypes';

type OpenSwipeState = { open: SwipeRowRef | null; touched: SwipeRowRef | null };

const state: OpenSwipeState = { open: null, touched: null };

export function markRowOpen(row: SwipeRowRef) {
	if (state.open && state.open !== row) state.open.current?.close();
	state.open = row;
}

export function markRowClosed(row: SwipeRowRef) {
	if (state.open === row) state.open = null;
}

export function markRowTouched(row: SwipeRowRef) {
	state.touched = row;
}

export function closeOpenRow() {
	state.open?.current?.close();
}

export function closeOpenRowUnlessTouched() {
	if (state.open && state.open !== state.touched) state.open.current?.close();
	state.touched = null;
}
