import { StyleSheet } from 'react-native';
import { Avatar } from '@/shared/features/theme/components/Avatar';
import { Pressable } from '@/shared/features/theme/components/Pressable';
import { NameLabel } from '@/shared/features/theme/components/NameLabel';
import { useThemedStyles } from '@/shared/features/theme/hooks/useThemedStyles';
import type { Theme } from '@/shared/features/theme/types/themeTypes';
import type { RecommendedProfile } from '@/domains/user/domains/friends/shared/features/friends-types/friendsTypes';
import {
	profileName,
	similarProfileLabel,
} from '@/domains/user/domains/friends/features/similar-profiles/similarProfileLabels';
import { SIMILAR_CARD_WIDTH } from '@/domains/user/domains/friends/features/similar-profiles/similarProfilesConfig';

type SimilarProfileCardProps = {
	profile: RecommendedProfile;
	onOpen: (userId: string) => void;
};

export function SimilarProfileCard({ profile, onOpen }: SimilarProfileCardProps) {
	const { styles } = useThemedStyles(createStyles);
	const name = profileName(profile);

	return (
		<Pressable
			style={styles.card}
			onPress={() => onOpen(profile.id)}
			accessibilityLabel={similarProfileLabel(profile)}
		>
			<Avatar uri={profile.avatarUrl} name={name} size="xl" />
			<NameLabel name={name} variant="card" />
		</Pressable>
	);
}

function createStyles(theme: Theme) {
	const styles = StyleSheet.create({
		card: {
			width: SIMILAR_CARD_WIDTH,
			marginRight: theme.spacing.md,
			alignItems: 'center',
			padding: theme.spacing.smd,
			backgroundColor: theme.colors.surface,
		},
	});
	return styles;
}
