import { useEffect, useRef } from 'react';
import { usePlayer } from '@/domains/playback/shared/features/player/hooks/usePlayer';
import { useNowPlaying } from '@/domains/playback/shared/features/player/hooks/useNowPlaying';
import { useBrowserMediaHandlers } from '@/domains/playback/features/audio-engine/features/media-session/hooks/useBrowserMediaHandlers';
import { useBrowserMediaMetadata } from '@/domains/playback/features/audio-engine/features/media-session/hooks/useBrowserMediaMetadata';
import { useBrowserPlaybackState } from '@/domains/playback/features/audio-engine/features/media-session/hooks/useBrowserPlaybackState';
import { browserMediaSession } from '@/domains/playback/features/audio-engine/features/media-session/lib/browserMediaSession';

export function useMediaSession(): void {
	const nowPlaying = useNowPlaying();
	const { seekTo } = usePlayer();
	const session = browserMediaSession();
	const latest = useRef({ nowPlaying, seekTo });
	useEffect(() => {
		latest.current = { nowPlaying, seekTo };
	});
	useBrowserMediaHandlers(nowPlaying, latest);
	useBrowserMediaMetadata(nowPlaying.track);
	useBrowserPlaybackState(nowPlaying);
	useEffect(
		() => () => {
			if (!session) return;
			session.metadata = null;
			session.playbackState = 'none';
		},
		[session],
	);
}
