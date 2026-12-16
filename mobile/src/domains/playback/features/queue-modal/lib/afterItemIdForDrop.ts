import { afterIndexForDrop } from '@/shared/features/list-reorder/afterIndexForDrop';
import type { QueueItem } from '@/domains/playback/shared/features/player/types/queueTypes';

export function afterItemIdForDrop(
	upcoming: QueueItem[],
	from: number,
	to: number,
): string | null | undefined {
	const index = afterIndexForDrop(upcoming.length, from, to);
	return index === null || index === undefined ? index : upcoming[index].id;
}
