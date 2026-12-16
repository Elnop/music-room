import { alertStore } from '@/shared/features/alerts/alertStore';
import { showAlert } from '@/shared/features/alerts/showAlert.web';

beforeEach(() => alertStore.setState({ queue: [] }));

describe('showAlert (web)', () => {
	it('queues the alert for the dialog host, in order', () => {
		const buttons = [{ text: 'Annuler', style: 'cancel' as const }, { text: 'Supprimer' }];
		showAlert('Supprimer ?', 'Définitif.', buttons);
		showAlert('Erreur', 'Réessayez.', []);

		expect(alertStore.getState().queue).toStrictEqual([
			{ title: 'Supprimer ?', message: 'Définitif.', buttons },
			{ title: 'Erreur', message: 'Réessayez.', buttons: [] },
		]);
	});
});
