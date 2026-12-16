import type { Track } from '@/shared/features/tracks/types/trackTypes';
import type { QueueItem } from '@/domains/playback/shared/features/player/types/queueTypes';
import type { QueueTrack } from '@/shared/features/tracks/types/playbackTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';

export function hashStringToNumber(str: string): number {
	let hash = 0;
	for (let i = 0; i < str.length; i++) {
		const chr = str.charCodeAt(i);
		hash = (hash << 5) - hash + chr;
		hash |= 0;
	}
	return Math.abs(hash);
}

type PlayableFields = {
	id: number;
	title: string;
	artist: string;
	durationMs: number;
	trackUri: string;
	albumArt: string | null;
};

function build({ id, title, artist, durationMs, trackUri, albumArt }: PlayableFields) {
	return {
		id,
		title,
		description: null,
		duration: durationMs,
		genre: null,
		artwork_url: albumArt,
		permalink_url: trackUri,
		user: {
			id,
			username: artist,
			avatar_url: albumArt,
			permalink_url: trackUri,
		},
		playable: true,
	};
}

export function queueTrackToSoundCloud(track: QueueTrack): SoundCloudTrack {
	return build({
		id: hashStringToNumber(track.trackUri),
		title: track.title,
		artist: track.artist,
		durationMs: track.durationMs,
		trackUri: track.trackUri,
		albumArt: track.albumArt,
	});
}

export function trackToSoundCloud(track: Track): SoundCloudTrack;
export function trackToSoundCloud(item: QueueItem): SoundCloudTrack;
export function trackToSoundCloud(input: Track | QueueItem): SoundCloudTrack {
	if ('track' in input) return queueTrackToSoundCloud(input.track);
	const parsed = Number.parseInt(input.id, 10);
	const id = !Number.isNaN(parsed) ? parsed : hashStringToNumber(input.trackUri || input.id);
	return build({
		id,
		title: input.title,
		artist: input.artist,
		durationMs: input.durationMs,
		trackUri: input.trackUri,
		albumArt: input.albumArt || null,
	});
}
