import { useEffect } from 'react';
import { useIsLocalTarget } from '@/domains/playback/features/audio-engine/hooks/useIsLocalTarget';
import { useNextQueueItem } from '@/domains/playback/features/audio-engine/hooks/useNextQueueItem';
import { usePrefetchRequest } from '@/domains/playback/features/audio-engine/hooks/usePrefetchRequest';
import { usePrefetchWindow } from '@/domains/playback/features/audio-engine/hooks/usePrefetchWindow';
import { dropStalePrefetch } from '@/domains/playback/features/audio-engine/lib/nextTrackPrefetch';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';

export function useNextTrackPrefetch(player: AudioPlayer): void {
	const isPlaying = usePlayerState((state) => state.playbackState === 'playing');
	const isLocal = useIsLocalTarget();
	const next = useNextQueueItem();
	const inWindow = usePrefetchWindow(player);

	useEffect(() => {
		dropStalePrefetch(isLocal, next.key, next.currentId);
	}, [isLocal, next.key, next.currentId]);

	usePrefetchRequest(next, isLocal && isPlaying && inWindow && !next.stepping);
}
