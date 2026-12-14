import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/shared/features/sign-in/lib/loadScript';

export const loadScript = jest.fn<typeof Real.loadScript>();

export const isScriptLoadError = jest.fn<typeof Real.isScriptLoadError>();
