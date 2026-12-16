import { usePlayer } from '@/domains/playback/shared/features/player/hooks/usePlayer';
import { usePlaybackControls } from '@/domains/playback/shared/features/player/hooks/usePlaybackControls';
import { largeArtwork } from '@/domains/playback/shared/features/artwork/largeArtwork';
import { useModalOpen } from '@/domains/playback/features/player-modal/hooks/useModalOpen';
import { usePlayerColors } from '@/domains/playback/features/player-modal/hooks/usePlayerColors';
import { usePlayerSheets } from '@/domains/playback/features/player-modal/hooks/usePlayerSheets';
import type { PlayerModalState } from '@/domains/playback/features/player-modal/playerModalTypes';
import {
	playerTransport,
	playerTransportActions,
} from '@/domains/playback/features/player-modal/lib/playerTransport';

export function usePlayerModal(): PlayerModalState {
	const { error } = usePlayer();
	const open = useModalOpen();
	const controls = usePlaybackControls();
	const { nowPlaying } = controls;
	const artworkUrl = largeArtwork(nowPlaying.track?.artworkUrl);

	return {
		...open,
		sheets: usePlayerSheets(open.isModalOpen),
		...usePlayerColors(artworkUrl),
		track: nowPlaying.track,
		artworkUrl,
		error,
		isRemote: nowPlaying.isRemote,
		deviceLabel: nowPlaying.deviceLabel,
		transport: playerTransport(controls),
		transportActions: playerTransportActions(controls),
		controls,
	};
}
