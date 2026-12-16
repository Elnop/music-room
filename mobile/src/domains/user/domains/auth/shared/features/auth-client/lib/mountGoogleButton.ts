import { logger } from '@/shared/features/logging/logger';
import { renderGoogleButton } from '@/domains/user/domains/auth/shared/features/auth-client/lib/googleSignIn.web';
import type { GoogleButtonVariant } from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';
import type {
	GoogleButtonCallbacks,
	GoogleButtonTarget,
} from '@/domains/user/domains/auth/shared/features/auth-client/types/googleButtonTypes';

export function mountGoogleButton(
	target: GoogleButtonTarget,
	variant: GoogleButtonVariant,
	{ onCredential, onFailure }: GoogleButtonCallbacks,
): () => void {
	let mounted = true;
	let release: (() => void) | undefined;
	renderGoogleButton(target, variant, onCredential).then(
		(done) => {
			if (mounted) release = done;
			else done();
		},
		(error: unknown) => {
			logger.warn('[OAuth] Google button not rendered:', {
				errorMessage: error instanceof Error ? error.message : String(error),
			});
			if (mounted) onFailure();
		},
	);
	return () => {
		mounted = false;
		release?.();
	};
}
