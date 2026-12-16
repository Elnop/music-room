import { selectPlaysPlaylist } from '@/domains/playback/shared/features/player/lib/queueSelectors';
import { queueItem, queueState } from '@test-support/queueFixtures';
import type { QueueState } from '@/domains/playback/shared/features/player/types/queueTypes';

function withBlock(currentItemId: string | null, ids: string[]): QueueState {
	return {
		...queueState(currentItemId, []),
		items: [
			queueItem('x'),
			...ids.map((id) => ({ ...queueItem(id), sourcePlaylistId: 'p1', blockId: 'blk' })),
		],
	};
}

describe('queueSelectors', () => {
	it('tells whether this device plays an item of a playlist', () => {
		const state = withBlock('p-1', ['p-1', 'p-2']);
		expect(selectPlaysPlaylist(state, 'p-2', 'p1')).toBe(true);
		expect(selectPlaysPlaylist(state, 'p-1', 'other')).toBe(false);
		expect(selectPlaysPlaylist(state, 'x', 'p1')).toBe(false);
		expect(selectPlaysPlaylist(state, null, 'p1')).toBe(false);
		expect(selectPlaysPlaylist(state, 'gone', 'p1')).toBe(false);
	});
});
