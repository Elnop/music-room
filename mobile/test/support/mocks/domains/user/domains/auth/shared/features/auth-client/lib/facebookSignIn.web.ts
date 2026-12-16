import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/shared/features/auth-client/lib/facebookSignIn.web';

export const initializeFacebookSDK = jest.fn<typeof Real.initializeFacebookSDK>();

export const preloadFacebookSdk = jest.fn<typeof Real.preloadFacebookSdk>();

export const signInWithFacebook = jest.fn<typeof Real.signInWithFacebook>();
