import type { GoogleButtonSlot } from '@/domains/user/domains/auth/shared/features/auth-types/authTypes';

export type SocialSignIn = {
	onGoogle: () => void;
	onFacebook: () => void;
	googleButton?: GoogleButtonSlot | undefined;
	isPending: boolean;
};
