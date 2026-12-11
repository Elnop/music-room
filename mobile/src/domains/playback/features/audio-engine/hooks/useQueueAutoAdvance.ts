import { useEffect, useRef } from 'react';
import { useAudioPlayerStatus } from '@/domains/playback/features/audio-engine/hooks/useAudioPlayerStatus';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';
import { isLocalTarget } from '@/domains/playback/features/audio-engine/lib/isLocalTarget';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import { queueStore } from '@/domains/playback/shared/features/player/stores/queueStore';

export function useQueueAutoAdvance(player: AudioPlayer): void {
	const { didJustFinish } = useAudioPlayerStatus(player);
	const loadCounter = usePlayerState((state) => state.loadCounter);
	const isPlaying = usePlayerState((state) => state.playbackState === 'playing');
	const wasFinishedRef = useRef(false);
	const finishedLoadRef = useRef<number | null>(null);

	useEffect(() => {
		const risingEdge = didJustFinish && !wasFinishedRef.current;
		wasFinishedRef.current = didJustFinish;
		if (!risingEdge || !isPlaying || finishedLoadRef.current === loadCounter) return;
		if (!isLocalTarget()) return;
		finishedLoadRef.current = loadCounter;
		queueStore.getState().next();
	}, [didJustFinish, isPlaying, loadCounter]);
}
