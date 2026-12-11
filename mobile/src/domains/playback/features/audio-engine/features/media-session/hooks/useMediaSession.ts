import { useEffect, useRef } from 'react';
import { usePlayer } from '@/domains/playback/shared/features/player/hooks/usePlayer';
import { useNowPlaying } from '@/domains/playback/shared/features/player/hooks/useNowPlaying';
import { useMediaControlListener } from '@/domains/playback/features/audio-engine/features/media-session/hooks/useMediaControlListener';
import { useMediaControlsEnabled } from '@/domains/playback/features/audio-engine/features/media-session/hooks/useMediaControlsEnabled';
import { useMediaMetadata } from '@/domains/playback/features/audio-engine/features/media-session/hooks/useMediaMetadata';
import { useMediaPlaybackState } from '@/domains/playback/features/audio-engine/features/media-session/hooks/useMediaPlaybackState';
import type { SentState } from '@/domains/playback/features/audio-engine/features/media-session/mediaSessionTypes';

export function useMediaSession(): void {
	const nowPlaying = useNowPlaying();
	const { seekTo } = usePlayer();
	const latest = useRef({ nowPlaying, seekTo });
	const sent = useRef<SentState | null>(null);
	useEffect(() => {
		latest.current = { nowPlaying, seekTo };
	});
	useMediaControlListener(latest, sent);
	useMediaControlsEnabled(nowPlaying, sent);
	useMediaMetadata(nowPlaying, sent);
	useMediaPlaybackState(nowPlaying, sent);
}
