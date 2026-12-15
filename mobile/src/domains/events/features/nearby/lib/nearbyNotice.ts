import { Platform } from 'react-native';
import texts from '@/domains/events/features/nearby/locales/fr/nearbyNotice.json';
import type { NearbyNotice, PositionState } from '@/domains/events/features/nearby/nearbyTypes';

function privacy(): string {
	return Platform.OS === 'web' ? texts.privacyWeb : texts.privacyNative;
}

function denied(): NearbyNotice {
	if (Platform.OS === 'web') {
		return {
			message: `${texts.deniedWeb} ${privacy()}`,
		};
	}
	return {
		message: `${texts.deniedNative} ${privacy()}`,
		action: 'settings',
	};
}

export function nearbyNotice(state: PositionState): NearbyNotice {
	switch (state.status) {
		case 'needs-permission':
			return {
				message: `${texts.needsPermission} ${privacy()}`,
				action: 'request',
			};
		case 'denied':
			return denied();
		case 'disabled':
			return { message: texts.disabled };
		case 'timed-out':
			return {
				message: texts.timedOut,
				action: 'retry',
			};
		case 'checking':
		case 'waiting':
			return { message: texts.checking };
		case 'located':
			return { message: texts.located };
	}
}
