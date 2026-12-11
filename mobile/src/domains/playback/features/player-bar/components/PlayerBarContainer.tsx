import type { PlayerSheets } from '@/domains/playback/shared/features/full-screen-sheet/playerSheetsTypes';
import { usePlayerBar } from '@/domains/playback/features/player-bar/hooks/usePlayerBar';
import { PlayerBarView } from '@/domains/playback/features/player-bar/components/presenters/PlayerBarView';

type PlayerBarContainerProps = PlayerSheets;

export function PlayerBarContainer(sheets: PlayerBarContainerProps) {
	const data = usePlayerBar();
	return <PlayerBarView data={data} {...sheets} />;
}
