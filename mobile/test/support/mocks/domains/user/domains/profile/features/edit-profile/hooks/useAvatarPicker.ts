import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/profile/features/edit-profile/hooks/useAvatarPicker';

export const useAvatarPicker = jest.fn<typeof Real.useAvatarPicker>();
