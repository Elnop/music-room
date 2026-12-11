import { readLocalBlob } from '@/shared/features/backend/lib/apiClient';

export async function jpegFormData(field: string, uri: string, _name: string): Promise<FormData> {
	const image = await readLocalBlob(uri);
	const form = new FormData();
	form.append(field, image);
	return form;
}
