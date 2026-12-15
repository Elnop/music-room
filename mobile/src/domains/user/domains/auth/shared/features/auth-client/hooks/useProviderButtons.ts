import type {
	GoogleButtonSlot,
	GoogleButtonVariant,
} from '@/domains/user/domains/auth/shared/features/auth-client/types/authTypes';

export function useProviderButtons(
	_onGoogleCredential: () => void,
	_variant: GoogleButtonVariant,
): GoogleButtonSlot | undefined {
	return undefined;
}
