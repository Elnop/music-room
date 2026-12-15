import { useSyncExternalStore } from 'react';
import type {
	AudioPlayer,
	AudioPlayerStatus,
} from '@/domains/playback/shared/features/player/types/playerTypes';

export function useAudioPlayerStatus(player: AudioPlayer): AudioPlayerStatus {
	return useSyncExternalStore(player.subscribe, player.getStatus);
}
