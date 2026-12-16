import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/square-image/prepareSquareImage';

export const prepareSquareImage = jest.fn<typeof Real.prepareSquareImage>();
