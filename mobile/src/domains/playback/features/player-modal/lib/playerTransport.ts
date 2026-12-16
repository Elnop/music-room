import type { PlaybackControls } from '@/domains/playback/shared/features/player/types/playerTypes';
import type {
	PlayerTransportActions,
	PlayerTransportState,
} from '@/domains/playback/features/player-modal/playerModalTypes';

export function playerTransport(controls: PlaybackControls): PlayerTransportState {
	return {
		isPlaying: controls.nowPlaying.isPlaying,
		isLoading: controls.nowPlaying.isLoading,
		canGoPrevious: controls.canGoPrevious,
		canGoNext: controls.canGoNext,
		playDisabled: controls.playDisabled,
	};
}

export function playerTransportActions(controls: PlaybackControls): PlayerTransportActions {
	return {
		onPrevious: controls.handlePrevious,
		onPlayPause: controls.handlePlayPause,
		onNext: controls.handleNext,
	};
}
