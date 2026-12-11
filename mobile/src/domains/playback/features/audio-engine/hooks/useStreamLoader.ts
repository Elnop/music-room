import { useEffect, useRef } from 'react';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import { loadStream } from '@/domains/playback/features/audio-engine/lib/loadStream';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';

export function useStreamLoader(): void {
	const currentTrack = usePlayerState((state) => state.currentTrack);
	const loadCounter = usePlayerState((state) => state.loadCounter);
	const loadCounterRef = useRef(loadCounter);

	useEffect(() => {
		loadCounterRef.current = loadCounter;
	}, [loadCounter]);

	useEffect(() => {
		if (!currentTrack) {
			playerStore.getState().setStreamUrl(null);
			return;
		}
		if (playerStore.getState().needsStreamLoad) return;
		void loadStream(currentTrack, () => loadCounterRef.current === loadCounter);
	}, [loadCounter, currentTrack]);
}
