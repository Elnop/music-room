import { afterIndexForDrop } from '@/shared/features/list-reorder/afterIndexForDrop';
import type { TrackInPlaylist } from '@/shared/features/tracks/types/trackTypes';

export function afterRankForDrop(
	tracks: TrackInPlaylist[],
	from: number,
	to: number,
): string | null | undefined {
	const index = afterIndexForDrop(tracks.length, from, to);
	return index === null || index === undefined ? index : tracks[index].rank;
}
