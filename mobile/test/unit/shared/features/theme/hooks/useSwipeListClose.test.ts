import { renderHook } from '@testing-library/react-native';
import { useSwipeListClose } from '@/shared/features/theme/hooks/useSwipeListClose';
import {
	closeOpenRow,
	closeOpenRowUnlessTouched,
} from '@test-support/mocks/shared/features/theme/lib/openSwipeRow';

jest.mock('@/shared/features/theme/lib/openSwipeRow', () =>
	require('@test-support/mocks/shared/features/theme/lib/openSwipeRow'),
);

describe('useSwipeListClose', () => {
	beforeEach(() => jest.clearAllMocks());

	it('closes the open row when the list starts scrolling', () => {
		const { result } = renderHook(() => useSwipeListClose());

		result.current.onScrollBeginDrag();

		expect(closeOpenRow).toHaveBeenCalledTimes(1);
	});

	it('closes the open row on a touch that is not on it', () => {
		const { result } = renderHook(() => useSwipeListClose());

		result.current.onTouchStart();

		expect(closeOpenRowUnlessTouched).toHaveBeenCalledTimes(1);
	});
});
