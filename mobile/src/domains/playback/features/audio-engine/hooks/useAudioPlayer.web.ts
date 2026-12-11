import { useEffect, useMemo } from 'react';
import { playerStore } from '@/domains/playback/shared/features/player/stores/playerStore';
import { autoplayStore } from '@/domains/playback/features/audio-engine/autoplayStore';
import { HtmlAudioPlayer } from '@/domains/playback/features/audio-engine/lib/HtmlAudioPlayer';
import type {
	AudioPlayer,
	PlaybackEvents,
} from '@/domains/playback/shared/features/player/types/playerTypes';
import type { StreamProtocol } from '@/shared/features/tracks/types/soundcloudTypes';

const playbackEvents: PlaybackEvents = {
	onPlayBlocked: () => {
		autoplayStore.getState().setBlocked(true);
		playerStore.getState().pause();
	},
	onPlaying: () => autoplayStore.getState().setBlocked(false),
};

export function useAudioPlayer(source: string, protocol: StreamProtocol): AudioPlayer {
	const player = useMemo(
		() => new HtmlAudioPlayer(source, protocol, playbackEvents),
		[source, protocol],
	);
	useEffect(() => {
		player.attach();
		return () => player.detach();
	}, [player]);
	return player;
}
