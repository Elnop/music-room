import { useEffect } from 'react';
import { useVolumeState } from '@/domains/playback/shared/features/volume/useVolumeState';
import type { AudioPlayer } from '@/domains/playback/shared/features/player/types/playerTypes';

export function usePlayerVolume(player: AudioPlayer): void {
	const volume = useVolumeState((state) => state.volume);
	const muted = useVolumeState((state) => state.muted);

	useEffect(() => {
		player.volume = muted ? 0 : volume;
	}, [player, volume, muted]);
}
