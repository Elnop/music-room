import type { ViewProps } from 'react-native';
import { menuAnchorActions } from '@/shared/features/theme/menuAnchorStore';
import type { ContextMenuProps, MenuAnchor } from '@/shared/features/theme/types/menuTypes';

type BrowserEvent = {
	preventDefault: () => void;
	stopPropagation: () => void;
};

type BrowserMouseEvent = BrowserEvent & {
	clientX: number;
	clientY: number;
};

type KeyDownEvent = Parameters<NonNullable<ViewProps['onKeyDown']>>[0];

function isMenuKey({ key, shiftKey }: KeyDownEvent['nativeEvent']) {
	return key === 'ContextMenu' || (key === 'F10' && shiftKey);
}

const NONE: ContextMenuProps = {};

export function useContextMenu(onOpen: (() => void) | undefined): ContextMenuProps {
	if (!onOpen) return NONE;
	const openMenu = onOpen;

	function open(event: BrowserEvent, rect: Omit<MenuAnchor, 'align'>) {
		event.preventDefault();
		event.stopPropagation();
		menuAnchorActions.set({ ...rect, align: 'start' });
		openMenu();
	}

	return {
		onContextMenu: (event: BrowserMouseEvent) =>
			open(event, { x: event.clientX, y: event.clientY, width: 0, height: 0 }),
		onKeyDown: (event: KeyDownEvent) => {
			if (!isMenuKey(event.nativeEvent) || typeof event.currentTarget === 'number') return;
			const rect = event.currentTarget.getBoundingClientRect();
			open(event, { x: rect.left, y: rect.top, width: rect.width, height: rect.height });
		},
	};
}

export function useContextMenuDismiss(onClose: () => void): ContextMenuProps {
	return {
		onContextMenu: (event: BrowserEvent) => {
			event.preventDefault();
			onClose();
		},
	};
}
