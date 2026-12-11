import { musicControlApi } from '@/features/playback/features/control-delegation/shared/features/delegation/musicControlApi';
import { showError, showSuccess } from '@/shared/features/theme/lib/toast';
import { apiErrorMessage } from '@/shared/features/backend/lib/apiErrorMessage';

export async function saveDeviceName(deviceId: string, name: string | null): Promise<boolean> {
	try {
		await musicControlApi.renameDevice(deviceId, name);
		showSuccess('Appareil renommé');
		return true;
	} catch (error) {
		showError(apiErrorMessage(error, "Impossible de renommer l'appareil"));
		return false;
	}
}
