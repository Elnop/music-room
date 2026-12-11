import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { useContextMenuDismiss } from '@/shared/features/theme/hooks/useContextMenu';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { pixelFrame } from '@/shared/features/theme/lib/pixelFrame';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { menuPlacement } from '@/features/playlists/features/editor/shared/features/action-sheet/menuPlacement';
import type { MenuAnchor } from '@/shared/features/theme/types/menuTypes';

const MENU_WIDTH = 320;

type AnchoredMenuProps = {
	anchor: MenuAnchor;
	onClose: () => void;
	children: React.ReactNode;
};

export function AnchoredMenu({ anchor, onClose, children }: AnchoredMenuProps) {
	const { styles } = useThemedStyles(createStyles);
	const placement = menuPlacement(anchor, useWindowDimensions(), MENU_WIDTH);
	const contextMenu = useContextMenuDismiss(onClose);

	return (
		<View style={StyleSheet.absoluteFill} {...contextMenu}>
			<Pressable
				style={StyleSheet.absoluteFill}
				onPress={onClose}
				accessibilityRole="none"
				accessibilityLabel="Fermer"
			/>
			<View style={[styles.menu, placement]} accessibilityRole="menu">
				{children}
			</View>
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		menu: {
			position: 'absolute',
			width: MENU_WIDTH,
			...pixelFrame(theme),
			overflow: 'hidden',
			backgroundColor: theme.colors.surface,
			...theme.shadows.large,
		},
	});
	return styles;
}
