import { useEffect, useState } from 'react';
import { deviceService } from '@/shared/features/backend/deviceService';
import type { DeviceInfo } from '@/shared/features/backend/types/deviceTypes';

export function useDeviceInfo(): DeviceInfo | null {
	const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);

	useEffect(() => {
		deviceService.getDeviceInfo().then((info) => {
			setDeviceInfo(info);
		});
	}, []);

	return deviceInfo;
}
