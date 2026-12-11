import React from 'react';
import { View } from 'react-native';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { createListStyles } from '@/domains/playlists/domains/browse/shared/features/playlist-grid/lib/listStyles';

type HomeSectionProps = {
	spacer?: 'before' | 'after';
	children: React.ReactNode;
};

export function HomeSection({ spacer, children }: HomeSectionProps) {
	const { styles } = useThemedStyles(createListStyles);

	return (
		<>
			{spacer === 'before' && <View style={styles.sectionSpacer} />}
			<View style={styles.section}>{children}</View>
			{spacer === 'after' && <View style={styles.sectionSpacer} />}
		</>
	);
}
