import { queueState } from '@test-support/queueFixtures';
import {
	currentItem,
	nextItem,
	selectHasNext,
	selectHasPrevious,
} from '@/domains/playback/shared/features/player/lib/queueNavigation';
import type { QueueItem } from '@/domains/playback/shared/features/player/types/queueTypes';

function mockItem(id: string): QueueItem {
	return {
		id,
		rank: id,
		sourcePlaylistId: null,
		blockId: null,
		blockDetached: false,
		track: {
			title: id,
			artist: 'Artist',
			durationMs: 180000,
			album: null,
			albumArt: null,
			trackUri: 'uri',
		},
	};
}

describe('queueNavigation', () => {
	it('computes currentItem, nextItem, selectHasNext, selectHasPrevious', () => {
		const items = [mockItem('1'), mockItem('2'), mockItem('3')];
		const state = { currentItemId: '2', items };

		expect(currentItem(state)?.id).toBe('2');
		expect(nextItem(state)?.id).toBe('3');
		expect(selectHasNext(state)).toBe(true);
		expect(selectHasPrevious(state)).toBe(true);

		const lastState = { currentItemId: '3', items };
		expect(selectHasNext(lastState)).toBe(false);
		expect(selectHasPrevious(lastState)).toBe(true);

		const firstState = { currentItemId: '1', items };
		expect(selectHasNext(firstState)).toBe(true);
		expect(selectHasPrevious(firstState)).toBe(false);

		const emptyState = { currentItemId: null, items: [] };
		expect(currentItem(emptyState)).toBeUndefined();
		expect(nextItem(emptyState)).toBeUndefined();
		expect(selectHasNext(emptyState)).toBe(false);
		expect(selectHasPrevious(emptyState)).toBe(false);
	});

	it('derives next and previous availability from the current item', () => {
		expect(selectHasNext(queueState(null, []))).toBe(false);
		expect(selectHasNext(queueState(null))).toBe(true);
		expect(selectHasPrevious(queueState(null))).toBe(false);
		expect(selectHasNext(queueState('a'))).toBe(true);
		expect(selectHasPrevious(queueState('a'))).toBe(false);
		expect(selectHasNext(queueState('c'))).toBe(false);
		expect(selectHasPrevious(queueState('c'))).toBe(true);
	});

	it('picks the item after the current one, or the first with nothing current', () => {
		expect(nextItem(queueState(null))?.id).toBe('a');
		expect(nextItem(queueState('a'))?.id).toBe('b');
		expect(nextItem(queueState('c'))).toBeUndefined();
		expect(nextItem(queueState(null, []))).toBeUndefined();
	});
});
