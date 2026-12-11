import { useAudioPlayer as useExpoAudioPlayer } from 'expo-audio';
import type { AudioPlayer } from '@/features/playback/shared/features/player/types/playerTypes';
import type { StreamProtocol } from '@/shared/features/tracks/types/soundcloudTypes';

export function useAudioPlayer(source: string, _protocol: StreamProtocol): AudioPlayer {
	return useExpoAudioPlayer(source);
}
