import { afterItemIdForDrop } from '@/domains/playback/features/queue-modal/lib/afterItemIdForDrop';

type QueueItem = Parameters<typeof afterItemIdForDrop>[0][number];

const upcoming = ['u1', 'u2', 'u3', 'u4'].map((id) => ({ id }) as QueueItem);

describe('afterItemIdForDrop', () => {
	it('drags down by dropping after the target item', () => {
		expect(afterItemIdForDrop(upcoming, 0, 2)).toBe('u3');
		expect(afterItemIdForDrop(upcoming, 1, 3)).toBe('u4');
	});

	it('drags to the top, right after the current item', () => {
		expect(afterItemIdForDrop(upcoming, 3, 0)).toBeNull();
	});

	it('drags up mid list by dropping after the item above the target', () => {
		expect(afterItemIdForDrop(upcoming, 3, 1)).toBe('u1');
	});

	it('sends nothing when the item is dropped where it was', () => {
		expect(afterItemIdForDrop(upcoming, 1, 1)).toBeUndefined();
	});

	it('ignores indexes outside the list', () => {
		expect(afterItemIdForDrop(upcoming, 4, 0)).toBeUndefined();
		expect(afterItemIdForDrop(upcoming, 0, -1)).toBeUndefined();
		expect(afterItemIdForDrop([], 0, 0)).toBeUndefined();
	});
});
