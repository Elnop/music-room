import { afterIndexForDrop } from '@/shared/features/list-reorder/afterIndexForDrop';

describe('afterIndexForDrop', () => {
	it('drops after the target row when dragging down', () => {
		expect(afterIndexForDrop(4, 1, 3)).toBe(3);
	});

	it('drops after the row above the target when dragging up', () => {
		expect(afterIndexForDrop(4, 3, 1)).toBe(0);
	});

	it('drops at the top as null', () => {
		expect(afterIndexForDrop(4, 2, 0)).toBeNull();
	});

	it('ignores a drop where the row was', () => {
		expect(afterIndexForDrop(4, 2, 2)).toBeUndefined();
	});

	it('ignores indexes outside the list', () => {
		expect(afterIndexForDrop(4, 4, 0)).toBeUndefined();
		expect(afterIndexForDrop(4, 0, -1)).toBeUndefined();
		expect(afterIndexForDrop(0, 0, 1)).toBeUndefined();
	});
});
