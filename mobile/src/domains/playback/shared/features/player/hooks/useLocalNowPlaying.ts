import { useMemo } from 'react';
import { useLocalTiming } from '@/domains/playback/shared/features/player/hooks/useLocalTiming';
import { useLocalTransport } from '@/domains/playback/shared/features/player/hooks/useLocalTransport';
import { usePlaybackStatus } from '@/domains/playback/shared/features/player/hooks/usePlaybackStatus';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import { toNowPlayingTrack } from '@/domains/playback/shared/features/player/lib/toNowPlayingTrack';
import type { NowPlaying } from '@/domains/playback/shared/features/player/types/playerTypes';

export function useLocalNowPlaying(): NowPlaying {
	const currentTrack = usePlayerState((state) => state.currentTrack);
	const status = usePlaybackStatus(currentTrack);
	const timing = useLocalTiming(currentTrack);
	const transport = useLocalTransport(timing.positionMs);
	const track = useMemo(() => toNowPlayingTrack(currentTrack), [currentTrack]);

	return { isRemote: false, track, ...status, ...timing, deviceLabel: null, ...transport };
}
