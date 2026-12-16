import { StyleSheet } from 'react-native';
import { PixelIcon } from '@/shared/features/theme/components/PixelIcon';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { VisibilityLevel } from '@/domains/user/domains/profile/shared/features/profile/types/privacyTypes';
import {
	VISIBILITY_ICONS,
	VISIBILITY_LABELS,
} from '@/domains/user/domains/profile/features/privacy-settings/configs/visibilityConfig';
import { Text } from '@/shared/features/theme/components/Text';

type VisibilityOptionProps = {
	option: VisibilityLevel;
	isSelected: boolean;
	onSelect: (value: VisibilityLevel) => void;
};

export function VisibilityOption({ option, isSelected, onSelect }: VisibilityOptionProps) {
	const { styles, theme } = useThemedStyles(createStyles);

	return (
		<Pressable
			style={[styles.option, isSelected && styles.optionSelected]}
			onPress={() => onSelect(option)}
			accessibilityLabel={VISIBILITY_LABELS[option]}
		>
			<PixelIcon
				icon={VISIBILITY_ICONS[option]}
				size={14}
				color={isSelected ? theme.colors.textInverse : theme.colors.textSecondary}
			/>
			<Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
				{VISIBILITY_LABELS[option]}
			</Text>
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		option: {
			flex: 1,
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'center',
			paddingVertical: theme.spacing.sm + theme.spacing.xxs,
			paddingHorizontal: theme.spacing.sm,
			gap: theme.spacing.xs,
		},
		optionSelected: {
			backgroundColor: theme.colors.primary,
		},
		optionLabel: {
			fontSize: theme.typography.sizes.sm,
			fontFamily: theme.typography.families.regular,
			color: theme.colors.textSecondary,
		},
		optionLabelSelected: {
			color: theme.colors.textInverse,
		},
	});
	return styles;
}
