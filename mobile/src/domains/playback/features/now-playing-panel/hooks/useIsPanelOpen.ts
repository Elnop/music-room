import { useNowPlayingPanelState } from '@/domains/playback/shared/features/panel/useNowPlayingPanelState';

export function useIsPanelOpen(): boolean {
	return useNowPlayingPanelState((state) => state.isOpen);
}
