export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

export const isValidEmail = (email: string): boolean => emailPattern.test(email);

export const isValidPassword = (password: string): boolean =>
  passwordPattern.test(password);

export const isValidFullName = (name: string): boolean => name.trim().length > 0;