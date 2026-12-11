import { useBottomPadding } from '@/shared/features/theme/hooks/useBottomPadding';
import { useSession } from '@/shared/features/backend/hooks/useSession';
import { useEditProfileForm } from '@/domains/user/domains/profile/features/edit-profile/hooks/useEditProfileForm';
import { usePhotoMenu } from '@/domains/user/domains/profile/features/edit-profile/hooks/usePhotoMenu';

export function useEditProfile() {
	const bottomPadding = useBottomPadding();
	const user = useSession((s) => s.user);
	const photoMenu = usePhotoMenu(Boolean(user?.avatarUrl));
	const form = useEditProfileForm(user);

	return {
		bottomPadding,
		form,
		photo: {
			user,
			isUploading: photoMenu.isUploading,
			isLoading: form.isLoading,
			onOpenMenu: photoMenu.openPhotoMenu,
		},
	};
}
