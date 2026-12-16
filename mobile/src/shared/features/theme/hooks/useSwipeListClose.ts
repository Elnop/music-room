import { closeOpenRow, closeOpenRowUnlessTouched } from '@/shared/features/theme/lib/openSwipeRow';

export function useSwipeListClose() {
	return { onScrollBeginDrag: closeOpenRow, onTouchStart: closeOpenRowUnlessTouched };
}
