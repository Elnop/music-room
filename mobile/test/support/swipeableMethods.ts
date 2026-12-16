import { jest } from '@jest/globals';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

export const swipeableMethods = {
	close: jest.fn<SwipeableMethods['close']>(),
	openLeft: jest.fn<SwipeableMethods['openLeft']>(),
	openRight: jest.fn<SwipeableMethods['openRight']>(),
	reset: jest.fn<SwipeableMethods['reset']>(),
};
