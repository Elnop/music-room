import { ActionSheet } from '@/domains/playlists/domains/editor/shared/features/action-sheet/components/ActionSheet';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';
import type { TrackActions } from '@/domains/playlists/domains/editor/features/track-actions/trackActionsTypes';
import { trackActionsHeading } from '@/domains/playlists/domains/editor/features/track-actions/lib/trackActionsHeading';
import { TrackActionsBody } from '@/domains/playlists/domains/editor/features/track-actions/components/presenters/TrackActionsBody';

type TrackActionsViewProps = {
	actions: TrackActions;
	anchor: MenuAnchor | null;
	onClose: () => void;
};

export function TrackActionsView({ actions, anchor, onClose }: TrackActionsViewProps) {
	return (
		<ActionSheet
			visible={actions.visible}
			heading={trackActionsHeading(actions)}
			onClose={onClose}
			placement={{ anchor, tall: true }}
		>
			<TrackActionsBody actions={actions} />
		</ActionSheet>
	);
}
