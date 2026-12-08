import { act } from '@testing-library/react-native';
import type { AlertButton } from 'react-native';
import { alertStore } from '@/shared/alerts/alertStore';

export function resetAlertQueue() {
	alertStore.setState({ queue: [] });
}

export function pushAlert(buttons: AlertButton[], title = 'Supprimer ?', message = 'Définitif.') {
	return act(() => alertStore.getState().push({ title, message, buttons }));
}
