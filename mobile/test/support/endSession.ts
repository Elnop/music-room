import { notifySessionEnd } from '@/shared/backend/lib/sessionEnd';

export function endSession() {
	notifySessionEnd();
}
