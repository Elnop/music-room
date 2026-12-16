import { jest } from '@jest/globals';
import type * as Real from '@/domains/playback/domains/control-delegation/features/remote-device/lib/remoteListening';

export const bindListening = jest.fn<typeof Real.bindListening>();

export const bindControl = jest.fn<typeof Real.bindControl>();
