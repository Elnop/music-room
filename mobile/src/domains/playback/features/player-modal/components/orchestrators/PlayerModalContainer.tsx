import type { PlayerSheets } from '@/domains/playback/shared/features/full-screen-sheet/playerSheetsTypes';
import { usePlayerModal } from '@/domains/playback/features/player-modal/hooks/usePlayerModal';
import { usePlayerModalGestures } from '@/domains/playback/features/player-modal/hooks/usePlayerModalGestures';
import { useSeekPosition } from '@/domains/playback/shared/features/seek-bar/useSeekPosition';
import { useArtworkCarousel } from '@/domains/playback/features/player-modal/hooks/useArtworkCarousel';
import { PlayerModalView } from '@/domains/playback/features/player-modal/components/presenters/PlayerModalView';

type PlayerModalContainerProps = PlayerSheets;

export function PlayerModalContainer(sheets: PlayerModalContainerProps) {
	const modal = usePlayerModal();
	const gestures = usePlayerModalGestures(modal.isModalOpen, modal.closeModal);
	const seek = useSeekPosition(modal.controls.currentTime, modal.controls.handleSeek);
	const carousel = useArtworkCarousel(modal.track, modal.artworkUrl);

	return (
		<PlayerModalView
			modal={modal}
			gestures={gestures}
			seek={seek}
			carousel={carousel}
			{...sheets}
		/>
	);
}
