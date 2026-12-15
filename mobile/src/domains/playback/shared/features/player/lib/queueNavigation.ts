import type { QueueItem } from '@/domains/playback/shared/features/player/types/queueTypes';

type QueueItemsView = {
	currentItemId: string | null;
	items: QueueItem[];
};

function currentIndex(state: QueueItemsView): number {
	return state.currentItemId === null
		? -1
		: state.items.findIndex((item) => item.id === state.currentItemId);
}

export function currentItem(state: QueueItemsView): QueueItem | undefined {
	return state.items.find((item) => item.id === state.currentItemId);
}

export function nextItem(state: QueueItemsView): QueueItem | undefined {
	return state.items[currentIndex(state) + 1];
}

export function selectHasNext(state: QueueItemsView): boolean {
	return currentIndex(state) < state.items.length - 1;
}

export function selectHasPrevious(state: QueueItemsView): boolean {
	return currentIndex(state) > 0;
}
