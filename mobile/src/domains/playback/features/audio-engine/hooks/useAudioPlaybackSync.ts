import { useEffect } from 'react';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import { useStreamStart } from '@/domains/playback/features/audio-engine/hooks/useStreamStart';
import { syncPlayback } from '@/domains/playback/features/audio-engine/lib/syncPlayback';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';

export function useAudioPlaybackSync(player: AudioPlayer): void {
	const playbackState = usePlayerState((state) => state.playbackState);
	useStreamStart(player, playbackState);

	useEffect(() => {
		syncPlayback(player, playbackState);
	}, [player, playbackState]);
}
