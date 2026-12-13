import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { HiChevronDown } from "react-icons/hi";

const fieldBase =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-400 dark:focus:ring-blue-400/20 dark:disabled:bg-gray-800";

const errorField =
  "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20 dark:border-rose-400/50";

interface FieldLabelProps {
  htmlFor?: string;
  required?: boolean;
  children: ReactNode;
}

export const FieldLabel = ({ htmlFor, required, children }: FieldLabelProps) => (
  <label
    htmlFor={htmlFor}
    className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
  >
    {children}
    {required && <span className="ml-0.5 text-rose-500">*</span>}
  </label>
);

export const FieldError = ({ children }: { children?: ReactNode }) =>
  children ? (
    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-300">
      {children}
    </p>
  ) : null;

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  containerClassName?: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      label,
      error,
      icon,
      trailing,
      id,
      name,
      required,
      className = "",
      containerClassName = "",
      ...props
    },
    ref
  ) => {
    const inputId = id ?? name;

    return (
      <div className={containerClassName}>
        {label && (
          <FieldLabel htmlFor={inputId} required={required}>
            {label}
          </FieldLabel>
        )}

        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-400">
              {icon}
            </span>
          )}
          <input
            {...props}
            ref={ref}
            id={inputId}
            name={name}
            required={required}
            className={`${fieldBase} ${icon ? "pl-9" : ""} ${
              trailing ? "pr-10" : ""
            } ${error ? errorField : ""} ${className}`}
          />
          {trailing && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              {trailing}
            </span>
          )}
        </div>

        <FieldError>{error}</FieldError>
      </div>
    );
  }
);

TextInput.displayName = "TextInput";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      label,
      error,
      id,
      name,
      required,
      className = "",
      containerClassName = "",
      ...props
    },
    ref
  ) => {
    const inputId = id ?? name;

    return (
      <div className={containerClassName}>
        {label && (
          <FieldLabel htmlFor={inputId} required={required}>
            {label}
          </FieldLabel>
        )}
        <textarea
          {...props}
          ref={ref}
          id={inputId}
          name={name}
          required={required}
          className={`${fieldBase} min-h-28 resize-y ${error ? errorField : ""} ${className}`}
        />
        <FieldError>{error}</FieldError>
      </div>
    );
  }
);

TextArea.displayName = "TextArea";

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export const SelectInput = forwardRef<HTMLSelectElement, SelectInputProps>(
  (
    {
      label,
      error,
      id,
      name,
      required,
      className = "",
      containerClassName = "",
      children,
      ...props
    },
    ref
  ) => {
    const inputId = id ?? name;

    return (
      <div className={containerClassName}>
        {label && (
          <FieldLabel htmlFor={inputId} required={required}>
            {label}
          </FieldLabel>
        )}
        <div className="relative">
          <select
            {...props}
            ref={ref}
            id={inputId}
            name={name}
            required={required}
            className={`${fieldBase} appearance-none pr-9 ${
              error ? errorField : ""
            } ${className}`}
          >
            {children}
          </select>
          <HiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-base text-gray-400 dark:text-gray-400" />
        </div>
        <FieldError>{error}</FieldError>
      </div>
    );
  }
);

SelectInput.displayName = "SelectInput";
