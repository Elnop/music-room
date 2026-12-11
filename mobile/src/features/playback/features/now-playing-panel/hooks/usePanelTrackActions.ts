import { useState } from 'react';
import { toTrackInput } from '@/shared/features/tracks/lib/toTrackInput';
import { menuAnchorActions } from '@/shared/features/theme/menuAnchorStore';
import type { TrackActionsStart } from '@/shared/features/playback/types/trackActionsSheetTypes';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';
import type {
	PanelOpenActions,
	PanelTrackActions,
	PanelTrackSource,
} from '@/features/playback/features/now-playing-panel/nowPlayingPanelTypes';

export function usePanelTrackActions(source: PanelTrackSource | null): PanelTrackActions {
	const [actions, setActions] = useState<PanelOpenActions | null>(null);

	function openActions(anchor: MenuAnchor | undefined, start: TrackActionsStart) {
		menuAnchorActions.record(anchor);
		if (source) setActions({ track: toTrackInput(source), start });
	}

	return {
		actions,
		shareUrl: source ? toTrackInput(source).trackUri : null,
		onAddToPlaylist: (anchor) => openActions(anchor, 'playlists'),
		onMoreActions: (anchor) => openActions(anchor, 'actions'),
		onCloseActions: () => setActions(null),
	};
}
