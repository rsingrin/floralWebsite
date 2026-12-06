import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface Wrap {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

function FieldWrap({ label, name, error, hint, required, children }: Wrap) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={name}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && <small className="muted">{hint}</small>}
      {error && <small className="error" id={`${name}-error`}>{error}</small>}
    </div>
  );
}

type Common = { label: string; name: string; error?: string; hint?: string };

const aria = (name: string, error?: string) => ({
  id: name,
  name,
  'aria-invalid': Boolean(error) || undefined,
  'aria-describedby': error ? `${name}-error` : undefined,
});

export function TextField({ label, name, error, hint, ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldWrap {...{ label, name, error, hint, required: rest.required }}>
      <input {...aria(name, error)} {...rest} />
    </FieldWrap>
  );
}

export function TextArea({ label, name, error, hint, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldWrap {...{ label, name, error, hint, required: rest.required }}>
      <textarea {...aria(name, error)} rows={5} {...rest} />
    </FieldWrap>
  );
}

export function SelectField({
  label, name, error, hint, options, ...rest
}: Common & SelectHTMLAttributes<HTMLSelectElement> & { options: readonly string[] }) {
  return (
    <FieldWrap {...{ label, name, error, hint, required: rest.required }}>
      <select {...aria(name, error)} {...rest}>
        <option value="">Choose…</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </FieldWrap>
  );
}
