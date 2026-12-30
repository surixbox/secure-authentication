import { z } from 'zod';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_START_LETTER_REGEX = /^[A-Za-z]/;
export const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

const parseOptionalAge = (value: unknown): unknown => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return undefined;
    return Number(trimmed);
  }
  return value;
};

export const signupSchema = z.object({
  name: z
    .string({ error: 'Name is required.' })
    .trim()
    .min(1, 'Name is required.')
    .min(3, 'Name must be at least 3 characters long.')
    .max(500, 'Name cannot exceed 500 characters.'),
  email: z
    .string({ error: 'Email is required.' })
    .trim()
    .min(1, 'Email is required.')
    .toLowerCase()
    .regex(EMAIL_REGEX, 'Please enter a valid email address.'),
  password: z
    .string({ error: 'Password must be a string.' })
    .min(1, 'Password is required.')
    .regex(
      PASSWORD_START_LETTER_REGEX,
      'Password must start with an alphabetic letter.'
    )
    .min(8, 'Password must be at least 8 characters long.'),
  age: z.preprocess(
    parseOptionalAge,
    z
      .number({ error: 'Age must be a valid number.' })
      .refine(Number.isFinite, 'Age must be a valid number.')
      .int('Age must be a whole number.')
      .min(1, 'Age must be at least 1.')
      .max(150, 'Age cannot exceed 150.')
      .optional()
  ),
  phone: z
    .string({ error: 'Phone number must be a string.' })
    .trim()
    .min(1, 'Phone number is required.')
    .regex(
      PHONE_REGEX,
      'Please enter a valid phone number (7–20 digits, optional +, spaces, dashes, or parentheses).'
    ),
});

export const loginSchema = z.object({
  email: z
    .string({ error: 'Email is required.' })
    .trim()
    .min(1, 'Email is required.')
    .toLowerCase(),
  password: z
    .string({ error: 'Password is required.' })
    .min(1, 'Password is required.'),
});

export type SignupSchemaInput = z.infer<typeof signupSchema>;
export type LoginSchemaInput = z.infer<typeof loginSchema>;

export const formatZodErrors = (error: z.ZodError): Record<string, string> => {
  const fields: Record<string, string> = {};

  for (const issue of error.issues) {
    const fieldName = issue.path[0];
    const key = typeof fieldName === 'string' ? fieldName : 'body';
    if (!(key in fields)) {
      fields[key] = issue.message;
    }
  }

  return fields;
};
