import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/image-picker/pickImage';

export const pickImage = jest.fn<typeof Real.pickImage>();
