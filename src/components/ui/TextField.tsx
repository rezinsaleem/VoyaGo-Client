import { ErrorMessage, Field } from 'formik';
import { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

interface Props {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
}

/** A Formik field painted as a tailboard panel: lettered label, input, error line. */
export default function TextField({
  name,
  label,
  type = 'text',
  placeholder,
  autoComplete,
  inputMode,
}: Props) {
  const [shown, setShown] = useState(false);
  const isPassword = type === 'password';
  const id = `field-${name}`;
  return (
    <div className="mb-4">
      <div className="field-box flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="field-label block">
            {label}
          </label>
          <Field
            id={id}
            name={name}
            type={isPassword && shown ? 'text' : type}
            placeholder={placeholder}
            autoComplete={autoComplete}
            inputMode={inputMode}
            aria-describedby={`${id}-error`}
            className="field-input"
          />
        </div>
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            aria-pressed={shown}
            className="mb-0.5 p-1 text-tar/70 hover:text-tar"
          >
            {shown ? <FaEyeSlash aria-hidden /> : <FaEye aria-hidden />}
          </button>
        )}
      </div>
      <ErrorMessage name={name}>
        {(msg) => (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-vermilion">
            {msg}
          </p>
        )}
      </ErrorMessage>
    </div>
  );
}
