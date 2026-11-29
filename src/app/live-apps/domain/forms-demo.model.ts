export type SignupRole = 'student' | 'teacher' | 'employee' | 'founder' | 'other';

export const ACQUISITION_SOURCES: readonly string[] = [
  'Google',
  'Referred by friend',
  'Other',
];

export const RESERVED_DEMO_EMAIL = 'test@example.com';

export function checkEqualValues(first: string, second: string): boolean {
  return first === second;
}

export function checkMustContainQuestionMark(password: string): boolean {
  return password.includes('?');
}

export function checkEmailAvailable(email: string): boolean {
  return email.trim().toLowerCase() !== RESERVED_DEMO_EMAIL;
}
