import { StyleSheet, View } from 'react-native';
import { EmptyState } from '@/shared/features/theme/components/EmptyState';
import { Button } from '@/shared/features/theme/components/Button';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import ExclamationTriangleSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/exclamation-triangle-solid.svg';
import LockSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/lock-solid.svg';

type LoadFailureProps = {
	notFound: boolean;
	onRetry: () => void;
};

export function LoadFailure({ notFound, onRetry }: LoadFailureProps) {
	const { styles } = useThemedStyles(createStyles);

	return (
		<View style={styles.failure}>
			{notFound ? (
				<EmptyState icon={LockSolid} message="Playlist introuvable ou inaccessible" />
			) : (
				<>
					<EmptyState
						icon={ExclamationTriangleSolid}
						message="Impossible de charger la playlist"
						style={styles.failureMessage}
					/>
					<Button title="Réessayer" variant="outline" onPress={onRetry} />
				</>
			)}
		</View>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		failure: {
			flex: 1,
			alignItems: 'center',
			justifyContent: 'center',
			padding: theme.spacing.xl,
		},
		failureMessage: {
			marginBottom: theme.spacing.lg,
		},
	});
	return styles;
}
