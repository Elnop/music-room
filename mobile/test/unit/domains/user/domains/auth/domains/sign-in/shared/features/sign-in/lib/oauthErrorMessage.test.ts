import { ApiError } from '@/shared/features/backend/lib/ApiError';
import { oauthErrorMessage } from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/lib/oauthErrorMessage';

describe('oauthErrorMessage', () => {
	it('shows a French message when the backend refuses the Google token', () => {
		const failure = new ApiError('Invalid Google token', 'INVALID_TOKEN', undefined, 400);

		expect(oauthErrorMessage('google', failure)).toBe(
			'La connexion avec Google a échoué. Réessayez.',
		);
	});

	it('shows a French message when the backend refuses the Facebook token', () => {
		const failure = new ApiError('Invalid Facebook token', 'INVALID_TOKEN', undefined, 400);

		expect(oauthErrorMessage('facebook', failure)).toBe(
			'La connexion avec Facebook a échoué. Réessayez.',
		);
	});
});
