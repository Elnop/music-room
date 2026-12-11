import { FETCH_TIMEOUT_MS } from '@/domains/playback/shared/features/player/configs/playerConfig';
import { fetchStreamUrl } from '@/domains/playback/features/audio-engine/lib/fetchStreamUrl';
import { streamFailureMessage } from '@/domains/playback/features/audio-engine/lib/streamFailureMessage';
import { streamPrefetch } from '@/domains/playback/features/audio-engine/lib/streamPrefetch';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import type { StreamFetchResult } from '@/domains/playback/shared/features/player/types/playerTypes';

function applyStream(stream: StreamFetchResult): void {
	playerStore.getState().setStreamUrl(stream.streamUrl, stream.expiresAt, stream.protocol);
}

function takePrefetched(track: SoundCloudTrack): boolean {
	const prefetched = streamPrefetch.take(playerStore.getState().queueItemId, track.permalink_url);
	if (prefetched) applyStream(prefetched);
	return prefetched !== null;
}

async function fetchStream(track: SoundCloudTrack, isCurrent: () => boolean): Promise<void> {
	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
	try {
		const stream = await fetchStreamUrl(track.permalink_url, controller.signal);
		clearTimeout(timeoutId);
		if (isCurrent()) applyStream(stream);
	} catch (err) {
		clearTimeout(timeoutId);
		if (!isCurrent()) return;
		const message = streamFailureMessage(err, controller.signal.aborted);
		playerStore.getState().setTrackUnavailableError(message);
	}
}

export async function loadStream(track: SoundCloudTrack, isCurrent: () => boolean): Promise<void> {
	if (takePrefetched(track)) return;
	await fetchStream(track, isCurrent);
}
