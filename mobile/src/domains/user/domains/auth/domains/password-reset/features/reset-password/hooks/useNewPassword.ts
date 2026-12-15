import { useForm, useWatch } from 'react-hook-form';
import type { Control, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { newPasswordError } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/newPasswordError';
import type { NewPassword } from '@/domains/user/domains/auth/domains/password-reset/features/reset-password/resetPasswordTypes';
import { useFieldBinding } from '@/domains/user/domains/auth/shared/features/field-binding/useFieldBinding';

const newPasswordSchema = z
	.object({ newPassword: z.string(), confirmation: z.string() })
	.superRefine((fields, context) => {
		const invalid = newPasswordError(fields.newPassword, fields.confirmation);
		if (invalid) context.addIssue({ code: 'custom', path: ['newPassword'], message: invalid });
	});

type PasswordFields = z.infer<typeof newPasswordSchema>;

function useIsFilled(control: Control<PasswordFields>): boolean {
	const [newPassword, confirmation] = useWatch({
		control,
		name: ['newPassword', 'confirmation'],
	});
	return Boolean(newPassword) && Boolean(confirmation);
}

function validatePasswords(form: UseFormReturn<PasswordFields>): boolean {
	const result = newPasswordSchema.safeParse(form.getValues());
	if (result.success) form.clearErrors('newPassword');
	else form.setError('newPassword', { message: result.error.issues[0]?.message ?? '' });
	return result.success;
}

export function useNewPassword(): NewPassword {
	const form = useForm<PasswordFields>({
		resolver: zodResolver(newPasswordSchema),
		defaultValues: { newPassword: '', confirmation: '' },
	});
	const newPassword = useFieldBinding(form.control, 'newPassword');
	const confirmation = useFieldBinding(form.control, 'confirmation');
	const isFilled = useIsFilled(form.control);

	function clearingError(binding: typeof newPassword) {
		return (text: string) => {
			form.clearErrors('newPassword');
			binding.onChangeText(text);
		};
	}

	return {
		newPassword: { ...newPassword, onChangeText: clearingError(newPassword) },
		confirmation: { ...confirmation, onChangeText: clearingError(confirmation) },
		validate: () => validatePasswords(form),
		isFilled,
	};
}
