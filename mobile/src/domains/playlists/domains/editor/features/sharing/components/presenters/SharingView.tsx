import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { LoadingSpinner } from '@/shared/features/theme/components/LoadingSpinner';
import { useSwipeListClose } from '@/shared/features/theme/hooks/useSwipeListClose';
import { useTheme } from '@/shared/features/theme/hooks/useTheme';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { SharingBody } from '@/domains/playlists/domains/editor/features/sharing/components/presenters/SharingBody';
import { SharingHeader } from '@/domains/playlists/domains/editor/features/sharing/components/presenters/SharingHeader';
import type { PlaylistSharing } from '@/domains/playlists/domains/editor/features/sharing/sharingTypes';

type SharingViewProps = {
	sharing: PlaylistSharing;
};

export function SharingView({ sharing }: SharingViewProps) {
	const { theme } = useTheme();
	const swipeClose = useSwipeListClose();
	const { bottomPadding } = sharing;
	const styles = React.useMemo(() => createStyles(theme, bottomPadding), [theme, bottomPadding]);

	if (sharing.members.isLoading) return <LoadingSpinner fullScreen message="Chargement…" />;

	return (
		<View style={styles.container}>
			<ScrollView {...swipeClose} style={styles.container} contentContainerStyle={styles.scroll}>
				<SharingHeader mode={sharing.mode} />
				<SharingBody sharing={sharing} />
			</ScrollView>
		</View>
	);
}

function createStyles(theme: Theme, bottomPadding: number) {
	const styles = StyleSheet.create({
		container: { flex: 1, backgroundColor: theme.colors.background },
		scroll: { flexGrow: 1, paddingBottom: bottomPadding },
	});
	return styles;
}
