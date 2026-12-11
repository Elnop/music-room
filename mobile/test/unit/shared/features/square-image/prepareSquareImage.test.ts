import { prepareSquareImage } from '@/shared/features/square-image/prepareSquareImage';

const mockContext = {
	crop: jest.fn(),
	resize: jest.fn(),
	renderAsync: jest.fn(),
};
const mockSaveAsync = jest.fn();
const mockManipulate = jest.fn<typeof mockContext, [string]>();

jest.mock('expo-image-manipulator', () => ({
	ImageManipulator: { manipulate: (uri: string) => mockManipulate(uri) },
	SaveFormat: { JPEG: 'jpeg', PNG: 'png', WEBP: 'webp' },
}));

beforeEach(() => {
	mockManipulate.mockReturnValue(mockContext);
	mockContext.renderAsync.mockResolvedValue({ saveAsync: mockSaveAsync });
	mockSaveAsync.mockResolvedValue({ uri: 'file:///cache/avatar-512.jpg', width: 512, height: 512 });
});

describe('prepareSquareImage', () => {
	it('resizes a square image to a 512 px JPEG at 0.8', async () => {
		const uri = await prepareSquareImage({ uri: 'file:///picked.png', width: 1200, height: 1200 });

		expect(uri).toBe('file:///cache/avatar-512.jpg');
		expect(mockManipulate).toHaveBeenCalledWith('file:///picked.png');
		expect(mockContext.crop).not.toHaveBeenCalled();
		expect(mockContext.resize).toHaveBeenCalledWith({
			width: 512,
			height: 512,
		});
		expect(mockSaveAsync).toHaveBeenCalledWith({ format: 'jpeg', compress: 0.8 });
	});

	it('crops a non-square image to its centred square first', async () => {
		await prepareSquareImage({ uri: 'file:///wide.jpg', width: 1000, height: 600 });

		expect(mockContext.crop).toHaveBeenCalledWith({
			originX: 200,
			originY: 0,
			width: 600,
			height: 600,
		});
		expect(mockContext.crop.mock.invocationCallOrder[0]).toBeLessThan(
			mockContext.resize.mock.invocationCallOrder[0],
		);
	});
});
