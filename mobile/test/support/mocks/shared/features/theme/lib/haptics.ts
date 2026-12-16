import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/theme/lib/haptics';

export const hapticTap = jest.fn<typeof Real.hapticTap>();

export const hapticSelection = jest.fn<typeof Real.hapticSelection>();

export const hapticSuccess = jest.fn<typeof Real.hapticSuccess>();
