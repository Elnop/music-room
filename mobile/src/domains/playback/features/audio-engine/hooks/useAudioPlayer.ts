import { useMemo } from 'react';
import { useAudioPlayer as useExpoAudioPlayer } from 'expo-audio';
import { ExpoAudioPlayer } from '@/domains/playback/features/audio-engine/lib/ExpoAudioPlayer';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';
import type { StreamProtocol } from '@/shared/features/tracks/types/soundcloudTypes';

export function useAudioPlayer(source: string, _protocol: StreamProtocol): AudioPlayer {
	const expoPlayer = useExpoAudioPlayer(source);
	return useMemo(() => new ExpoAudioPlayer(expoPlayer), [expoPlayer]);
}
