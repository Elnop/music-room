import React from 'react';
import { StyleSheet, View } from 'react-native';
import { UserNameLines } from '@/shared/features/theme/components/UserNameLines';
import type { UserSummary } from '@/shared/features/user-summary/userSummaryTypes';

type UserNamesProps = {
	user: Pick<UserSummary, 'username' | 'displayName'>;
	singleLine?: boolean;
	children?: React.ReactNode;
};

export function UserNames({ user, singleLine = false, children }: UserNamesProps) {
	return (
		<View style={styles.userInfo}>
			<UserNameLines
				username={user.username}
				displayName={user.displayName}
				singleLine={singleLine}
			/>
			{children}
		</View>
	);
}

const styles = StyleSheet.create({
	userInfo: {
		flex: 1,
	},
});
