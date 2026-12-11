import type { NowPlayingTrack } from '@/features/playback/shared/features/player/types/playerTypes';
import type { SoundCloudTrack } from '@/shared/features/tracks/types/soundcloudTypes';

export function toNowPlayingTrack(track: SoundCloudTrack | null): NowPlayingTrack | null {
	if (!track) return null;
	return {
		id: track.id,
		title: track.title,
		artist: track.user.username,
		artworkUrl: track.artwork_url || track.user.avatar_url || null,
	};
}
