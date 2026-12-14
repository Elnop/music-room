import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/shared/features/player/lib/queueNavigation';

export const currentItem = jest.fn<typeof Real.currentItem>();

export const nextItem = jest.fn<typeof Real.nextItem>();

export const selectHasNext = jest.fn<typeof Real.selectHasNext>();

export const selectHasPrevious = jest.fn<typeof Real.selectHasPrevious>();
