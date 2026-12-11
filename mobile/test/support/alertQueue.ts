import { act } from '@testing-library/react-native';
import { createStore } from 'zustand/vanilla';
import type { AlertButton } from 'react-native';

type AlertRequest = {
	title: string;
	message: string;
	buttons: AlertButton[];
};

type AlertQueueState = {
	queue: AlertRequest[];
	push: (alert: AlertRequest) => void;
	dismiss: () => void;
};

const alertQueue = createStore<AlertQueueState>((set) => ({
	queue: [],
	push: (alert) => set((state) => ({ queue: [...state.queue, alert] })),
	dismiss: () => set((state) => ({ queue: state.queue.slice(1) })),
}));

export function resetAlertQueue() {
	alertQueue.setState({ queue: [] });
}

export function pushAlert(buttons: AlertButton[], title = 'Supprimer ?', message = 'Définitif.') {
	return act(() => alertQueue.getState().push({ title, message, buttons }));
}

export function alertQueueState() {
	return alertQueue;
}
