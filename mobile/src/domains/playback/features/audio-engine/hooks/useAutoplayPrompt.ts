import { useEffect, useRef } from 'react';
import { useAutoplayState } from '@/domains/playback/features/audio-engine/hooks/useAutoplayState';
import { showAutoplayPrompt } from '@/domains/playback/features/audio-engine/lib/showAutoplayPrompt';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';

export function useAutoplayPrompt(player: AudioPlayer): void {
	const blocked = useAutoplayState((state) => state.blocked);
	const playerRef = useRef(player);
	useEffect(() => {
		playerRef.current = player;
	}, [player]);

	useEffect(() => {
		if (!blocked) return;
		showAutoplayPrompt(() => playerRef.current.play());
	}, [blocked]);
}
