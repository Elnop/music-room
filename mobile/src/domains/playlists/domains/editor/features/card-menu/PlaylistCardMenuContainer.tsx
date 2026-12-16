import type { ReactNode } from 'react';
import { usePlaylistCardMenu } from '@/domains/playlists/domains/editor/features/card-menu/hooks/usePlaylistCardMenu';
import type {
	CardMenuNavigation,
	PlaylistCardMenu,
} from '@/domains/playlists/domains/editor/features/card-menu/cardMenuTypes';
import { PlaylistActionsSheet } from '@/domains/playlists/domains/editor/shared/features/action-sheet/components/PlaylistActionsSheet';
import { useMenuAnchor } from '@/domains/playlists/domains/editor/shared/features/menu-anchor/hooks/useMenuAnchor';
import type { PlanState } from '@/shared/features/subscription/subscriptionTypes';

type PlaylistCardMenuContainerProps = {
	navigation: CardMenuNavigation;
	premium: Pick<PlanState, 'isPremium' | 'refetch'>;
	children: (actionsFor: PlaylistCardMenu['actionsFor']) => ReactNode;
};

export function PlaylistCardMenuContainer({
	navigation,
	premium,
	children,
}: PlaylistCardMenuContainerProps) {
	const menu = usePlaylistCardMenu(navigation, premium);
	const anchor = useMenuAnchor(menu.visible);
	return (
		<>
			{children(menu.actionsFor)}
			{menu.sheet && (
				<PlaylistActionsSheet
					visible={menu.visible}
					anchor={anchor}
					onClose={menu.close}
					menu={menu.sheet}
				/>
			)}
		</>
	);
}
