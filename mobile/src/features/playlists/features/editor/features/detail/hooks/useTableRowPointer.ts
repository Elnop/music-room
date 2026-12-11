import { useContextMenu } from '@/shared/features/theme/hooks/useContextMenu';
import { useHover } from '@/features/playlists/features/editor/features/detail/hooks/useHover';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';

export function useTableRowPointer(onShowActions?: (anchor?: MenuAnchor) => void) {
	const { hovered, hoverProps } = useHover();
	const contextMenu = useContextMenu(onShowActions);
	return { hovered, pointerProps: { ...hoverProps, ...contextMenu } };
}
