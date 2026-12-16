import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/theme/hooks/useTheme';

export const useTheme = jest.fn<typeof Real.useTheme>();
