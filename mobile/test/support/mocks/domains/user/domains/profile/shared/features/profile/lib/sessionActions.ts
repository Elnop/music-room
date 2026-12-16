import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/profile/shared/features/profile/lib/sessionActions';

export const logout = jest.fn<typeof Real.logout>();

export const setAvatarUrl = jest.fn<typeof Real.setAvatarUrl>();

export const setUser = jest.fn<typeof Real.setUser>();
