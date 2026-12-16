import { useCallback, useEffect } from 'react';
import { useAudioPlayer } from '@/domains/playback/features/audio-engine/hooks/useAudioPlayer';
import { useAudioPlaybackSync } from '@/domains/playback/features/audio-engine/hooks/useAudioPlaybackSync';
import { usePlayerState } from '@/domains/playback/shared/features/player/hooks/usePlayerState';
import { useStreamLoader } from '@/domains/playback/features/audio-engine/hooks/useStreamLoader';
import { setPositionReader } from '@/domains/playback/shared/features/player/lib/positionReader';
import {
	playerPositionMs,
	seekPlayer,
} from '@/domains/playback/features/audio-engine/lib/seekPlayer';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';

type PlayerAudio = {
	player: AudioPlayer;
	seekTo: (seconds: number) => void;
};

export function usePlayerAudio(): PlayerAudio {
	const streamUrl = usePlayerState((state) => state.streamUrl);
	const streamProtocol = usePlayerState((state) => state.streamProtocol);
	const player = useAudioPlayer(streamUrl || '', streamProtocol);

	useStreamLoader();
	useAudioPlaybackSync(player);

	useEffect(() => {
		setPositionReader(() => playerPositionMs(player));
		return () => setPositionReader(null);
	}, [player]);

	const seekTo = useCallback((seconds: number) => seekPlayer(player, seconds), [player]);

	return { player, seekTo };
}
