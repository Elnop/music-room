import { jest } from '@jest/globals';
import type * as Real from '@/domains/user/domains/auth/features/linked-accounts/hooks/useLinkedProviders';

export const useLinkedProviders = jest.fn<typeof Real.useLinkedProviders>();

export const useLinkProvider = jest.fn<typeof Real.useLinkProvider>();

export const useUnlinkProvider = jest.fn<typeof Real.useUnlinkProvider>();
