import { useMemo } from 'react';
import { View } from 'react-native';
import type { DimensionValue } from 'react-native';
import { useTheme } from '@/shared/features/theme/hooks/useTheme';
import { SkeletonBlock } from '@/shared/features/theme/components/SkeletonBlock';
import { createRowSkeletonStyles } from '@/shared/features/theme/lib/createRowSkeletonStyles';

type RowSkeletonLayoutProps = {
	radius: number;
	firstWidth: DimensionValue;
	secondWidth: DimensionValue;
};

export function SkeletonRow({ radius, firstWidth, secondWidth }: RowSkeletonLayoutProps) {
	const { theme } = useTheme();
	const styles = useMemo(() => createRowSkeletonStyles(theme), [theme]);
	return (
		<View style={styles.row}>
			<SkeletonBlock width={48} height={48} radius={radius} />
			<View style={styles.rowInfo}>
				<SkeletonBlock width={firstWidth} height={14} />
				<SkeletonBlock width={secondWidth} height={12} style={styles.secondLine} />
			</View>
		</View>
	);
}
