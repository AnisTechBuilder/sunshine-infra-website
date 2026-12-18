export const PASSWORD_POLICY_HINT =
  "Minimum 12 characters with uppercase, lowercase, number, and symbol.";

/**
 * Strong password policy shared between client validation, server endpoints, and unit tests.
 */
export function validateStrongPassword(password: string): string | null {
  if (password.length < 12) {
    return "Password must be at least 12 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter.";
  }
  if (!/\d/.test(password)) {
    return "Password must include at least one number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must include at least one special character.";
  }
  return null;
}
