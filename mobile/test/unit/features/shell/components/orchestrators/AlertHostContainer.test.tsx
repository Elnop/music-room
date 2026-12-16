import { Modal } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useStore } from 'zustand';
import { alertQueueState, pushAlert as push, resetAlertQueue } from '@test-support/alertQueue';
import { useAlertState } from '@test-support/mocks/features/shell/hooks/useAlertState';
import { AlertHostContainer } from '@/features/shell/components/orchestrators/AlertHostContainer';
import { provideTheme } from '@test-support/provideTheme';

jest.mock('@/features/shell/hooks/useAlertState', () =>
	require('@test-support/mocks/features/shell/hooks/useAlertState'),
);
jest.mock('@/shared/features/theme/hooks/useTheme', () =>
	require('@test-support/mocks/shared/features/theme/hooks/useTheme'),
);

beforeEach(provideTheme);

beforeEach(() => {
	resetAlertQueue();
	jest
		.mocked(useAlertState)
		.mockImplementation((selector) => useStore(alertQueueState(), selector));
});

describe('AlertHostContainer', () => {
	it('renders nothing without an alert, as on native platforms', () => {
		render(<AlertHostContainer />);
		expect(screen.toJSON()).toBeNull();
	});

	it('shows the alert with every button, and runs the one pressed', () => {
		const remove = jest.fn();
		const archive = jest.fn();
		render(<AlertHostContainer />);
		push([
			{ text: 'Annuler', style: 'cancel' },
			{ text: 'Archiver', onPress: archive },
			{ text: 'Supprimer', style: 'destructive', onPress: remove },
		]);

		expect(screen.getByText('Supprimer ?')).toBeTruthy();
		expect(screen.getByText('Définitif.')).toBeTruthy();
		fireEvent.press(screen.getByRole('button', { name: 'Supprimer' }));

		expect(remove).toHaveBeenCalledTimes(1);
		expect(archive).not.toHaveBeenCalled();
		expect(screen.queryByText('Supprimer ?')).toBeNull();
	});

	it('runs the cancel button on the backdrop and on Escape', () => {
		const cancel = jest.fn();
		render(<AlertHostContainer />);
		push([{ text: 'Annuler', style: 'cancel', onPress: cancel }, { text: 'Supprimer' }]);
		fireEvent.press(screen.getByLabelText('Fermer'));
		expect(cancel).toHaveBeenCalledTimes(1);

		push([{ text: 'Annuler', style: 'cancel', onPress: cancel }, { text: 'Supprimer' }]);
		act(() => screen.UNSAFE_getByType(Modal).props['onRequestClose']());
		expect(cancel).toHaveBeenCalledTimes(2);
		expect(screen.toJSON()).toBeNull();
	});

	it('offers OK when the alert has no button', () => {
		render(<AlertHostContainer />);
		push([]);
		fireEvent.press(screen.getByRole('button', { name: 'OK' }));
		expect(screen.toJSON()).toBeNull();
	});

	it('shows queued alerts one after the other', () => {
		render(<AlertHostContainer />);
		push([{ text: 'Premier' }]);
		push([], 'Deuxième', '');
		fireEvent.press(screen.getByRole('button', { name: 'Premier' }));
		expect(screen.getByText('Deuxième')).toBeTruthy();
	});
});
