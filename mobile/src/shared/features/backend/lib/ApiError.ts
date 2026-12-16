export class ApiError extends Error {
	code: string;
	details?: unknown;
	status?: number | undefined;
	why?: string | undefined;
	fix?: string | undefined;

	constructor(message: string, code: string, details?: unknown, status?: number) {
		super(message);
		this.name = 'ApiError';
		this.code = code;
		this.details = details;
		this.status = status;
	}
}
