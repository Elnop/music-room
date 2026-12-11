import { StyleSheet } from 'react-native';
import { Text } from '@/shared/features/theme/components/Text';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import { avatarInitials } from '@/shared/features/theme/lib/avatarInitials';
import { displayText } from '@/shared/features/theme/lib/pixelFrame';
import type { Theme } from '@/shared/features/theme/types/themeTypes';

type AvatarInitialsProps = {
	name?: string | undefined;
	dimension: number;
};

export function AvatarInitials({ name, dimension }: AvatarInitialsProps) {
	const { styles, theme } = useThemedStyles(createStyles);
	const initials = avatarInitials(name);
	const ratio = initials.length > 1 ? 0.38 : 0.44;
	return (
		<Text style={[styles.initials, displayText(theme, dimension * ratio, 'initials')]}>
			{initials}
		</Text>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		initials: {
			color: theme.colors.onColor,
			fontFamily: theme.typography.families.display,
		},
	});
	return styles;
}
