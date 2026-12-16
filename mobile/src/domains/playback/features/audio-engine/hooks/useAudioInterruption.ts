import { useEffect, useRef } from 'react';
import { useAudioPlayerStatus } from '@/domains/playback/features/audio-engine/hooks/useAudioPlayerStatus';
import {
	followNativePlaying,
	isSettled,
} from '@/domains/playback/features/audio-engine/lib/nativeInterruption';
import { isLocalTarget } from '@/domains/playback/features/audio-engine/lib/isLocalTarget';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';

export function useAudioInterruption(player: AudioPlayer): void {
	const status = useAudioPlayerStatus(player);
	const lastRef = useRef<{ id: number | string; playing: boolean } | null>(null);
	const statusId = status?.id;
	const nativePlaying = status?.playing === true;
	const settled = isSettled(status);

	useEffect(() => {
		if (statusId === undefined || statusId !== player?.id) return;
		const last = lastRef.current;
		const wasPlaying = last !== null && last.id === statusId && last.playing;
		lastRef.current = { id: statusId, playing: nativePlaying };
		if (wasPlaying === nativePlaying || !isLocalTarget() || !settled) return;
		if (player.playing !== nativePlaying) return;
		followNativePlaying(player, nativePlaying);
	}, [statusId, player, nativePlaying, settled]);
}
