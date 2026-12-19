import { z } from 'zod';

export const signupSchema = z.object({
	name: z.string().min(1, { error: 'Name is required' }).max(100),
	email: z
		.string()
		.trim()
		.max(255)
		.pipe(z.email({ error: 'Invalid email' })),
	password: z
		.string()
		.min(8, { error: 'Password must be atleast 8 char long' })
		.regex(/[A-Z]/, { error: 'Must contain at least one uppercase letter' })
		.regex(/[a-z]/, { error: 'Must contain at least one lowercase letter' })
		.regex(/[0-9]/, { error: 'Must contain at least one digit' })
		.regex(/[^A-Za-z0-9\s]/, {
			error: 'Must contain at least one special character',
		}),
});

export const loginSchema = z.object({
	email: z.string().trim().max(255).pipe(z.email('Invalid email')),
	password: z.string().min(1, 'Password is required'),
});
