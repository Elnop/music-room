import { TrackActionsSheet } from '@/app/TrackActionsSheet';
import { QueueSheet } from '@/app/QueueSheet';
import { AppOverlays } from '@/app/AppOverlays';
import { AppTabs } from '@/app/AppTabs';
import { DevicePickerSheetContainer } from '@/domains/playback/domains/control-delegation/features/device-picker/components/DevicePickerSheetContainer';
import { PlayerProvider } from '@/domains/playback/features/audio-engine/PlayerProvider';
import { useQueueSync } from '@/domains/playback/features/queue-sync/hooks/useQueueSync';
import { useRemoteTarget } from '@/domains/playback/features/audio-engine/hooks/useRemoteTarget';
import { MiniPlayerContainer } from '@/domains/playback/features/mini-player/components/MiniPlayerContainer';
import { PlayerBarContainer } from '@/domains/playback/features/player-bar/components/PlayerBarContainer';
import { NowPlayingPanelContainer } from '@/domains/playback/features/now-playing-panel/components/NowPlayingPanelContainer';
import { useIsPanelOpen } from '@/domains/playback/features/now-playing-panel/hooks/useIsPanelOpen';
import { useEventsSync } from '@/domains/events/features/events-sync/useEventsSync';
import { AppFrameLayout } from '@/features/shell/components/orchestrators/AppFrameLayout';
import type { PlayerSheets } from '@/domains/playback/shared/features/full-screen-sheet/playerSheetsTypes';

export type { AppTabsParamList } from '@/app/AppTabs';
export type { FriendsStackParamList } from '@/app/stacks/FriendsStack';

const PLAYER_SHEETS: PlayerSheets = {
	QueueModal: QueueSheet,
	DevicePicker: DevicePickerSheetContainer,
};

export function AppNavigator() {
	const panelOpen = useIsPanelOpen();
	useQueueSync();
	useEventsSync();
	useRemoteTarget();

	return (
		<PlayerProvider>
			<AppFrameLayout
				panelOpen={panelOpen}
				slots={{
					panel: panelOpen && (
						<NowPlayingPanelContainer {...PLAYER_SHEETS} TrackActionsSheet={TrackActionsSheet} />
					),
					playerBar: <PlayerBarContainer {...PLAYER_SHEETS} />,
					miniPlayer: <MiniPlayerContainer />,
					overlays: <AppOverlays sheets={PLAYER_SHEETS} />,
				}}
			>
				<AppTabs />
			</AppFrameLayout>
		</PlayerProvider>
	);
}
