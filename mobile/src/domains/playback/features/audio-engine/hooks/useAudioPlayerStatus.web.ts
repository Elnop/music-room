import { useSyncExternalStore } from 'react';
import type { HtmlAudioPlayer } from '@/domains/playback/features/audio-engine/lib/HtmlAudioPlayer';
import type {
	AudioPlayer,
	AudioPlayerStatus,
} from '@/domains/playback/shared/features/player/types/playerTypes';

export function useAudioPlayerStatus(player: AudioPlayer): AudioPlayerStatus {
	const browserPlayer = player as HtmlAudioPlayer;
	return useSyncExternalStore(browserPlayer.subscribe, browserPlayer.getStatus);
}
