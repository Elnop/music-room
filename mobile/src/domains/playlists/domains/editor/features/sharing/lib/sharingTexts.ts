import texts from '@/domains/playlists/domains/editor/features/sharing/locales/fr/sharingTexts.json';
import type { SharingMode } from '@/domains/playlists/domains/editor/features/sharing/sharingTypes';

export function sharingHeader({ isPrivate, isEditRestricted }: SharingMode) {
	if (isPrivate && isEditRestricted) {
		return {
			title: 'Accès et modification',
			subtitle: 'Gérez qui peut voir cette playlist et qui peut la modifier.',
		};
	}
	if (isPrivate) {
		return {
			title: 'Accès',
			subtitle: texts.privateSubtitle,
		};
	}
	if (isEditRestricted) {
		return { title: 'Éditeurs', subtitle: 'Gérez qui peut modifier cette playlist publique.' };
	}
	return { title: 'Playlist ouverte à tous', subtitle: 'Cette playlist est ouverte à tous.' };
}

export function membersTitle({ isPrivate, isEditRestricted }: SharingMode, count: number): string {
	if (isPrivate && isEditRestricted) return `Personnes ayant accès (${count})`;
	if (isPrivate) return `Invités (${count})`;
	return `Éditeurs (${count})`;
}

export function noMembersMessage({ isPrivate }: SharingMode): string {
	return isPrivate ? "Personne n'a encore accès à cette playlist" : 'Aucun éditeur ajouté';
}

export function settingFailureMessage(changes: { visibility?: string }): string {
	return changes.visibility
		? 'Impossible de changer la visibilité'
		: 'Impossible de changer le mode édition';
}

export function openEditWarning(isPrivate: boolean): string {
	return isPrivate ? 'Tous les membres pourront éditer' : 'Tout le monde pourra éditer';
}
