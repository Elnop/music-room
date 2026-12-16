import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/image-colors/useImageColors';

export const hexToRgba = jest.fn<typeof Real.hexToRgba>();

export const useImageColors = jest.fn<typeof Real.useImageColors>();
