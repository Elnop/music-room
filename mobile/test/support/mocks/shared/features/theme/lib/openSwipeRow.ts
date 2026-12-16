import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/theme/lib/openSwipeRow';

export const markRowOpen = jest.fn<typeof Real.markRowOpen>();
export const markRowClosed = jest.fn<typeof Real.markRowClosed>();
export const markRowTouched = jest.fn<typeof Real.markRowTouched>();
export const closeOpenRow = jest.fn<typeof Real.closeOpenRow>();
export const closeOpenRowUnlessTouched = jest.fn<typeof Real.closeOpenRowUnlessTouched>();
