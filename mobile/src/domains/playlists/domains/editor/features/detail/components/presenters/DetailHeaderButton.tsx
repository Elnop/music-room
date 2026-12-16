import type { Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ViewInstance } from 'react-native';
import { HeaderIconButton } from '@/domains/playlists/shared/features/header-button/HeaderIconButton';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import EllipsesHorizontalSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/ellipses-horizontal-solid.svg';

type DetailHeaderButtonProps = {
	visible: boolean;
	buttonRef: Ref<ViewInstance>;
	onPress: () => void;
};

export function DetailHeaderButton({ visible, buttonRef, onPress }: DetailHeaderButtonProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.slot}>
			{visible ? (
				<HeaderIconButton
					ref={buttonRef}
					icon={EllipsesHorizontalSolid}
					size={24}
					onPress={onPress}
					accessibilityLabel="Options de la playlist"
				/>
			) : null}
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		slot: {
			width: theme.controls.headerButton,
			height: theme.controls.headerButton,
			alignItems: 'center',
			justifyContent: 'center',
		},
	});
	return styles;
}
