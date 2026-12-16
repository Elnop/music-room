import type { QueueItem } from '@/domains/playback/shared/features/player/types/queueTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';

const HASH_MODULUS = 1_000_000_007;

export function soundCloudTrackOf(item: QueueItem): SoundCloudTrack {
	const id = [...item.track.trackUri].reduce(
		(sum, char) => (sum * 31 + char.charCodeAt(0)) % HASH_MODULUS,
		7,
	);
	return {
		id,
		title: item.track.title,
		description: null,
		duration: item.track.durationMs,
		genre: null,
		artwork_url: null,
		permalink_url: item.track.trackUri,
		user: { id, username: item.track.artist, avatar_url: null, permalink_url: '' },
		playable: true,
	};
}
