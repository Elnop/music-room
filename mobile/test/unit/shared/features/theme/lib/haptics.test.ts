import * as Haptics from 'expo-haptics';
import { hapticSelection, hapticSuccess, hapticTap } from '@/shared/features/theme/lib/haptics';

jest.mock('expo-haptics', () => ({
	impactAsync: jest.fn(),
	selectionAsync: jest.fn(),
	notificationAsync: jest.fn(),
	ImpactFeedbackStyle: { Light: 'light' },
	NotificationFeedbackType: { Success: 'success' },
}));

function flush() {
	return new Promise<void>((resolve) => setImmediate(() => resolve()));
}

describe('haptics', () => {
	beforeEach(() => {
		jest.mocked(Haptics.impactAsync).mockResolvedValue();
		jest.mocked(Haptics.selectionAsync).mockResolvedValue();
		jest.mocked(Haptics.notificationAsync).mockResolvedValue();
	});

	it('taps with a light impact', () => {
		hapticTap();
		expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
		expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
	});

	it('ticks a selection', () => {
		hapticSelection();
		expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
	});

	it('notifies a success', () => {
		hapticSuccess();
		expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
		expect(Haptics.notificationAsync).toHaveBeenCalledWith(
			Haptics.NotificationFeedbackType.Success,
		);
	});

	it('swallows a rejection from a device without a vibrator', async () => {
		(Haptics.impactAsync as jest.Mock).mockReturnValueOnce(
			Promise.reject(new Error('no vibrator')),
		);
		(Haptics.selectionAsync as jest.Mock).mockReturnValueOnce(
			Promise.reject(new Error('no vibrator')),
		);
		(Haptics.notificationAsync as jest.Mock).mockReturnValueOnce(
			Promise.reject(new Error('no vibrator')),
		);
		expect(() => {
			hapticTap();
			hapticSelection();
			hapticSuccess();
		}).not.toThrow();
		await flush();
	});
});
