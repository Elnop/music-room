import type { Control, FieldErrors } from 'react-hook-form';
import type { z } from 'zod';
import type { updateProfileSchema } from '@/domains/user/domains/profile/features/edit-profile/profileSchemas';
import type { SessionUser } from '@/shared/features/backend/types/sessionTypes';

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export type EditProfilePhotoState = {
	user: SessionUser | null;
	isUploading: boolean;
	isLoading: boolean;
	onOpenMenu: () => void;
};

export type EditProfileFormState = {
	control: Control<UpdateProfileInput>;
	errors: FieldErrors<UpdateProfileInput>;
	error: string | null;
	isLoading: boolean;
	isDirty: boolean;
	onSubmit: () => void;
	onCancel: () => void;
};

export type EditProfileFieldConfig = {
	label: string;
	max: number;
	placeholder: string;
	returnKeyType: 'next' | 'done';
	autoCapitalize?: 'words' | undefined;
	multiline?: boolean | undefined;
	numberOfLines?: number | undefined;
	onEnter?: (() => void) | undefined;
};
