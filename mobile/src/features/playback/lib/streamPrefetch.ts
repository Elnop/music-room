import { STREAM_RENEW_MARGIN_MS } from '@/features/playback/shared/features/player/configs/playerConfig';
import type { PrefetchedStream } from '@/features/playback/shared/features/player/types/playerTypes';

export function isStreamStale(expiresAt: number | null, now: number = Date.now()): boolean {
	return expiresAt !== null && expiresAt - now < STREAM_RENEW_MARGIN_MS;
}

let held: PrefetchedStream | null = null;

export const streamPrefetch = {
	peek(): PrefetchedStream | null {
		return held;
	},

	set(entry: PrefetchedStream): void {
		held = entry;
	},

	take(
		queueItemId: string | null,
		permalink: string,
		now: number = Date.now(),
	): PrefetchedStream | null {
		const entry = held;
		if (!entry || queueItemId === null) return null;
		if (entry.queueItemId !== queueItemId || entry.permalink !== permalink) return null;
		held = null;
		return isStreamStale(entry.expiresAt, now) ? null : entry;
	},

	clear(): void {
		held = null;
	},
};
