import { useCallback, useEffect, useRef, useState } from 'react';
import type { View } from 'react-native';
import { mountGoogleButton } from '@/domains/user/domains/auth/shared/features/sign-in/lib/mountGoogleButton';
import { preloadFacebookSdk } from '@/domains/user/domains/auth/shared/features/sign-in/lib/facebookSignIn.web';
import type { GoogleButtonTarget } from '@/domains/user/domains/auth/shared/features/sign-in/types/googleButtonTypes';
import type {
	GoogleButtonSlot,
	GoogleButtonVariant,
} from '@/domains/user/domains/auth/shared/features/sign-in/types/authTypes';

export function useProviderButtons(
	onGoogleCredential: () => void,
	variant: GoogleButtonVariant,
): GoogleButtonSlot | undefined {
	const [googleFailed, setGoogleFailed] = useState(false);
	const onCredential = useRef(onGoogleCredential);
	useEffect(() => {
		onCredential.current = onGoogleCredential;
	});

	useEffect(() => preloadFacebookSdk(), []);

	const slot = useCallback(
		(node: View | null) => {
			if (!node) return;
			return mountGoogleButton(node as unknown as GoogleButtonTarget, variant, {
				onCredential: () => onCredential.current(),
				onFailure: () => setGoogleFailed(true),
			});
		},
		[variant],
	);

	return googleFailed ? undefined : slot;
}
