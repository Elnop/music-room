import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/shared/features/auth-client/lib/mountGoogleButton';

export const mountGoogleButton = jest.fn<typeof Real.mountGoogleButton>();
