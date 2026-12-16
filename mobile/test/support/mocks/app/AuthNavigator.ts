import { jest } from '@jest/globals';
import type * as Real from '@/app/AuthNavigator';

export const AuthNavigator = jest.fn<typeof Real.AuthNavigator>();
