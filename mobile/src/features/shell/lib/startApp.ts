import { onBackendError } from '@/shared/features/backend/lib/backendErrors';
import { logger } from '@/shared/features/logging/logger';
import { restoreRedirectedPath } from '@/features/shell/lib/webBasePath';

export function startApp(): void {
	onBackendError((level, message, context) => logger[level](message, context));
	restoreRedirectedPath();
}
