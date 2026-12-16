import { useAudioPlayerStatus } from '@/domains/playback/features/audio-engine/hooks/useAudioPlayerStatus';
import { useStreamHealth } from '@/domains/playback/features/audio-engine/hooks/useStreamHealth';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';

export function useStreamWatchdog(player: AudioPlayer): void {
	const status = useAudioPlayerStatus(player);
	const isPlaying = usePlayerState((state) => state.playbackState === 'playing');
	useStreamHealth(player, isPlaying, {
		id: status?.id,
		playbackState: status?.playbackState,
		isLoaded: status?.isLoaded ?? false,
		currentTime: status?.currentTime ?? 0,
	});
}
