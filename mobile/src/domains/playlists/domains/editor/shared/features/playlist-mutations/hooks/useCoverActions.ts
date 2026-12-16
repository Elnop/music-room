import type { PlanState } from '@/shared/features/subscription/subscriptionTypes';
import { showCoverLocked } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/showCoverLocked';
import {
	pickUploadTask,
	removeTask,
} from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/lib/coverTasks';
import { useCoverTask } from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/hooks/useCoverTask';
import type {
	CoverActions,
	CoverNavigation,
} from '@/domains/playlists/domains/editor/shared/features/playlist-mutations/types/coverActionsTypes';

export function useCoverActions(
	navigation: CoverNavigation,
	playlistId: string,
	premium: Pick<PlanState, 'isPremium' | 'refetch'>,
): CoverActions {
	const { isUploading, perform } = useCoverTask({
		playlistId,
		navigation,
		refetchPlan: premium.refetch,
	});

	async function pickTask() {
		if (premium.isPremium) return pickUploadTask(playlistId);
		showCoverLocked(navigation);
		return null;
	}

	return {
		isPremium: premium.isPremium,
		isUploading,
		change: () => void perform(pickTask),
		remove: () => void perform(() => removeTask(playlistId)),
	};
}
