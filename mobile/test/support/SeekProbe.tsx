import { useContext, useEffect } from 'react';
import { PlayerContext } from '@/domains/playback/shared/features/player/configs/playerContextConfig';

type SeekProbeProps = {
	onSeekTo: (seekTo: (seconds: number) => void) => void;
};

export function SeekProbe({ onSeekTo }: SeekProbeProps) {
	const seekTo = useContext(PlayerContext)?.seekTo;
	useEffect(() => {
		if (seekTo) onSeekTo(seekTo);
	}, [onSeekTo, seekTo]);
	return null;
}
