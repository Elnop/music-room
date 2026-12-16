import texts from '@/domains/user/domains/friends/features/friends-list/locales/fr/friendsListEmpty.json';
import { StyleSheet } from 'react-native';
import { EmptyState } from '@/shared/features/theme/components/EmptyState';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { FriendsListState } from '@/domains/user/domains/friends/features/friends-list/friendsListTypes';
import ExclamationTriangleSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/exclamation-triangle-solid.svg';
import UsersSolid from '@hackernoon/pixel-icon-library/icons/SVG/solid/users-solid.svg';

type FriendsListEmptyProps = {
	friendsList: FriendsListState;
	onGoToSearch: () => void;
};

export function FriendsListEmpty({ friendsList, onGoToSearch }: FriendsListEmptyProps) {
	const { styles } = useThemedStyles(createStyles);

	return friendsList.loadFailed ? (
		<EmptyState
			style={styles.emptyState}
			icon={ExclamationTriangleSolid}
			message="Impossible de charger vos amis"
			action={{ label: 'Réessayer', onPress: friendsList.onRetry }}
		/>
	) : (
		<EmptyState
			style={styles.emptyState}
			icon={UsersSolid}
			message={texts.message}
			action={{
				label: 'Rechercher des utilisateurs',
				onPress: onGoToSearch,
			}}
		/>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		emptyState: {
			paddingTop: theme.spacing.xxl,
		},
	});
	return styles;
}
