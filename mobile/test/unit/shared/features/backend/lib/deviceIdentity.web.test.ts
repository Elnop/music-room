import AGENTS from '@test-support/fixtures/userAgents.json';
import { getDeviceName, getModelName } from '@/shared/features/backend/lib/deviceIdentity.web';

function setUserAgent(userAgent: string | undefined): void {
	Object.defineProperty(globalThis, 'navigator', {
		value: userAgent === undefined ? undefined : { userAgent },
		configurable: true,
	});
}

const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
afterAll(() => {
	if (original) Object.defineProperty(globalThis, 'navigator', original);
});

describe('deviceIdentity (web)', () => {
	it.each([
		[AGENTS.chromeWindows, 'Chrome on Windows'],
		[AGENTS.firefoxLinux, 'Firefox on Linux'],
		[AGENTS.safariMac, 'Safari on macOS'],
		[AGENTS.edgeWindows, 'Edge on Windows'],
		[AGENTS.chromeAndroid, 'Chrome on Android'],
		[AGENTS.safariIphone, 'Safari on iOS'],
	])('reads the browser and the system from %s', (userAgent, model) => {
		setUserAgent(userAgent);
		expect(getModelName()).toBe(model);
	});

	it('names the device in French for the device list', () => {
		setUserAgent(AGENTS.firefoxLinux);
		expect(getDeviceName()).toBe('Firefox sur Linux');
	});

	it('is null without a recognisable user agent', () => {
		setUserAgent(undefined);
		expect(getModelName()).toBeNull();
		setUserAgent('curl/8.0');
		expect(getDeviceName()).toBeNull();
	});
});
