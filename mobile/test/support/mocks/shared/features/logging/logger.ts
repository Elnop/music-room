import { jest } from '@jest/globals';
import type * as Real from '@/shared/features/logging/logger';

export const logger = {
	debug: jest.fn<typeof Real.logger.debug>(),
	info: jest.fn<typeof Real.logger.info>(),
	warn: jest.fn<typeof Real.logger.warn>(),
	error: jest.fn<typeof Real.logger.error>(),
} satisfies typeof Real.logger;
