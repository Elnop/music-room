import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/backend/hooks/useSession';

export const useSession = jest.fn<typeof Real.useSession>();
