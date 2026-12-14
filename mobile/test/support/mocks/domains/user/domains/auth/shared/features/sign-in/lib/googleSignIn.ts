import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/shared/features/sign-in/lib/googleSignIn';

export const configureGoogleSignIn = jest.fn<typeof Real.configureGoogleSignIn>();

export const signInWithGoogle = jest.fn<typeof Real.signInWithGoogle>();
