import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/shared/features/sign-in/lib/facebookSignIn';

export const initializeFacebookSDK = jest.fn<typeof Real.initializeFacebookSDK>();

export const signInWithFacebook = jest.fn<typeof Real.signInWithFacebook>();
