import { object, ref, string } from 'yup';
import { wholeNairaAmount } from './money';

const emailField = string()
  .trim()
  .email('Enter a valid email address')
  .required('Email is required');

// Matches the server rules in src/server/auth.ts.
const newPasswordField = string()
  .required('Password is required')
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be 128 characters or fewer');

export const signupSchema = object().shape({
  name: string().trim().required('Name is required').max(100, 'Name must be 100 characters or fewer'),
  email: emailField,
  password: newPasswordField,
});

export const loginSchema = object().shape({
  email: emailField,
  password: string().required('Password is required'),
});

export const createBudgetSchema = object().shape({
  name: string().required('Name is required'),
  purpose: string().required('Purpose is required'),
  startDate: string().required('Start date is required'),
  endDate: string().required('End date is required'),
});

export const addIncomeSchema = object().shape({
  name: string().required('Income name is required'),
  amount: wholeNairaAmount(),
  date: string().required('Date is required'),
});

export const createCategorySchema = object().shape({
  name: string().required('Category name is required'),
});

export const addManualExpenseSchema = object().shape({
  narration: string().required('Expense name is required'),
  date: string().required('Expense date is required'),
  amount: wholeNairaAmount(),
});

export const changePasswordSchema = object().shape({
  currentPassword: string().required('Current password is required'),
  newPassword: newPasswordField,
  confirmPassword: string()
    .required('Confirm your new password')
    .oneOf([ref('newPassword')], 'Passwords must match'),
});
