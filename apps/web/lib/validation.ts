export const validators = {
  phone: (value: string): string | null => {
    if (!value) return 'Phone number is required';
    if (!/^[6-9]\d{9}$/.test(value)) {
      return 'Please enter a valid 10-digit Indian phone number';
    }
    return null;
  },

  email: (value: string): string | null => {
    if (!value) return null; // Email is optional in most cases
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'Please enter a valid email address';
    }
    return null;
  },

  required: (value: any, fieldName: string = 'This field'): string | null => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return `${fieldName} is required`;
    }
    return null;
  },

  minLength: (value: string, min: number, fieldName: string = 'This field'): string | null => {
    if (value && value.length < min) {
      return `${fieldName} must be at least ${min} characters`;
    }
    return null;
  },

  maxLength: (value: string, max: number, fieldName: string = 'This field'): string | null => {
    if (value && value.length > max) {
      return `${fieldName} must not exceed ${max} characters`;
    }
    return null;
  },

  number: (value: string, fieldName: string = 'This field'): string | null => {
    if (value && isNaN(Number(value))) {
      return `${fieldName} must be a valid number`;
    }
    return null;
  },

  positiveNumber: (value: string, fieldName: string = 'This field'): string | null => {
    const num = Number(value);
    if (value && (isNaN(num) || num <= 0)) {
      return `${fieldName} must be a positive number`;
    }
    return null;
  },
};

export function validateForm(fields: Record<string, any>, rules: Record<string, ((value: any) => string | null)[]>): Record<string, string> {
  const errors: Record<string, string> = {};

  Object.keys(rules).forEach(fieldName => {
    const fieldRules = rules[fieldName];
    const value = fields[fieldName];

    for (const rule of fieldRules) {
      const error = rule(value);
      if (error) {
        errors[fieldName] = error;
        break; // Stop at first error for this field
      }
    }
  });

  return errors;
}
