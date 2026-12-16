import * as scanPermission from '@/domains/events/features/nearby/lib/scanPermission.web';

describe('scanPermission (web)', () => {
	it('grants the permission, so the screen never asks for it', async () => {
		await expect(scanPermission.hasScanPermission()).resolves.toBe(true);
		await expect(scanPermission.requestScanPermission()).resolves.toBe(true);
	});
});
