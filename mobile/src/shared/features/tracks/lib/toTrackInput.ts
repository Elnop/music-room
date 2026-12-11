import type { QueueTrack } from '@/shared/features/playback/types/queueTypes';
import type { AddQueueItemBody } from '@/shared/features/playback/types/playbackTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';
import type { Track } from '@/shared/features/tracks/types/trackTypes';

export function toTrackInput(track: SoundCloudTrack | Track | QueueTrack): AddQueueItemBody {
	if ('permalink_url' in track) {
		return {
			trackUri: track.permalink_url,
			title: track.title,
			artist: track.user.username,
			album: undefined,
			albumArt: track.artwork_url || track.user.avatar_url || undefined,
			durationMs: track.duration,
		};
	}
	return {
		trackUri: track.trackUri,
		title: track.title,
		artist: track.artist,
		album: track.album || undefined,
		albumArt: track.albumArt || undefined,
		durationMs: track.durationMs,
	};
}
