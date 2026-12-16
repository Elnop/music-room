import { readLocalBlob } from '@test-support/mocks/shared/features/backend/lib/apiClient';
import { jpegFormData } from '@/shared/features/backend/lib/jpegFormData.web';

jest.mock('@/shared/features/backend/lib/apiClient', () =>
	require('@test-support/mocks/shared/features/backend/lib/apiClient'),
);

describe('jpegFormData (web)', () => {
	it('appends the local image as a Blob, the only file part a browser FormData takes', async () => {
		const image = { size: 3 };
		jest.mocked(readLocalBlob).mockResolvedValue(image as unknown as Blob);
		const append = jest.spyOn(FormData.prototype, 'append');

		await jpegFormData('avatar', 'blob:http://localhost:8081/1', 'avatar.jpg');

		expect(readLocalBlob).toHaveBeenCalledWith('blob:http://localhost:8081/1');
		expect(append).toHaveBeenCalledWith('avatar', image);
	});
});
