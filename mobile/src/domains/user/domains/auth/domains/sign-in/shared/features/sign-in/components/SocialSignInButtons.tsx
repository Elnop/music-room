import { OrDivider } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/components/OrDivider';
import { GoogleRenderedButton } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/components/GoogleRenderedButton';
import { ProviderSignInButton } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/components/ProviderSignInButton';
import type { SocialSignIn } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/types/socialSignInTypes';

type SocialSignInButtonsProps = {
	social: SocialSignIn;
	disabled: boolean;
};

export function SocialSignInButtons({ social, disabled }: SocialSignInButtonsProps) {
	return (
		<>
			<OrDivider />
			{social.googleButton ? (
				<GoogleRenderedButton slot={social.googleButton} disabled={disabled} />
			) : (
				<ProviderSignInButton provider="google" onPress={social.onGoogle} disabled={disabled} />
			)}
			<ProviderSignInButton
				provider="facebook"
				onPress={social.onFacebook}
				disabled={disabled}
				besideGoogle={social.googleButton !== undefined}
			/>
		</>
	);
}
