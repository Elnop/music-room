import { jest } from '@jest/globals';
import { setPositionReader } from '@test-support/mocks/domains/playback/shared/features/player/lib/positionReader';

export function readRegisteredPositionMs(): number | null {
	const reader = jest.mocked(setPositionReader).mock.calls.at(-1)?.[0];
	return reader ? reader() : null;
}
