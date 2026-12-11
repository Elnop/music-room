import { usePlayerBarPanel } from '@/domains/playback/features/player-bar/hooks/usePlayerBarPanel';
import { usePlayerBarPlayback } from '@/domains/playback/features/player-bar/hooks/usePlayerBarPlayback';
import { usePlayerBarSheets } from '@/domains/playback/features/player-bar/hooks/usePlayerBarSheets';
import { usePlayerBarVolume } from '@/domains/playback/features/player-bar/hooks/usePlayerBarVolume';
import type { PlayerBarData } from '@/domains/playback/features/player-bar/playerBarTypes';

export function usePlayerBar(): PlayerBarData {
	const playback = usePlayerBarPlayback();
	const panel = usePlayerBarPanel(playback.nowPlaying);
	const volume = usePlayerBarVolume(playback.nowPlaying.isRemote);
	const sheets = usePlayerBarSheets();
	return { ...playback, panel, volume, sheets };
}
