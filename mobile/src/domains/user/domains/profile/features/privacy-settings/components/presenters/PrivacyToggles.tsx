import { StyleSheet, View } from 'react-native';
import { VisibilityToggle } from '@/domains/user/domains/profile/features/privacy-settings/components/presenters/VisibilityToggle';
import type { PrivacyEditing } from '@/domains/user/domains/profile/features/privacy-settings/privacySettingsTypes';
import { PRIVACY_TOGGLES } from '@/domains/user/domains/profile/features/privacy-settings/configs/privacyTogglesConfig';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { ProfilePrivacy } from '@/domains/user/domains/profile/shared/features/profile/types/privacyTypes';

type PrivacyTogglesProps = {
	privacy: ProfilePrivacy;
	onVisibilityChange: PrivacyEditing['onVisibilityChange'];
};

export function PrivacyToggles({ privacy, onVisibilityChange }: PrivacyTogglesProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.settings}>
			{PRIVACY_TOGGLES.map((toggle) => (
				<VisibilityToggle
					key={toggle.field}
					label={toggle.label}
					description={toggle.description}
					value={privacy[toggle.field]}
					onChange={(value) => onVisibilityChange(toggle.field, value)}
				/>
			))}
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		settings: {
			marginBottom: theme.spacing.xl,
		},
	});
	return styles;
}
