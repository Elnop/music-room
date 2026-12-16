import type { z } from 'zod';
import type {
	loginSchema,
	registerSchema,
} from '@/domains/user/domains/auth/domains/sign-in/shared/features/sign-in/authSchemas';

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
