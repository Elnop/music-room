import { useAudioPlayerStatus } from '@/domains/playback/features/audio-engine/hooks/useAudioPlayerStatus';
import {
	PREFETCH_AFTER_PLAYED_S,
	PREFETCH_WINDOW_S,
} from '@/domains/playback/shared/features/player/configs/playerConfig';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';

export function usePrefetchWindow(player: AudioPlayer): boolean {
	const status = useAudioPlayerStatus(player);
	const ownStatus = status !== undefined && status.id === player?.id;
	const duration = ownStatus ? (status.duration ?? 0) : 0;
	const currentTime = ownStatus ? (status.currentTime ?? 0) : 0;
	return (
		duration > 0 &&
		(currentTime >= PREFETCH_AFTER_PLAYED_S || duration - currentTime <= PREFETCH_WINDOW_S)
	);
}
