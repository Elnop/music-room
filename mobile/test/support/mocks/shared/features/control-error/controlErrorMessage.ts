import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/control-error/controlErrorMessage';

export const controlErrorMessage = jest.fn<typeof Real.controlErrorMessage>();
