import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/shared/features/auth-client/lib/googleSignIn.web';

export const configureGoogleSignIn = jest.fn<typeof Real.configureGoogleSignIn>();

export const renderGoogleButton = jest.fn<typeof Real.renderGoogleButton>();

export const signInWithGoogle = jest.fn<typeof Real.signInWithGoogle>();
