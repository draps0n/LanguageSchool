import type { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
interface InputFieldProps {
  label: string;
  type?: string;
  name: string;
  value?: string | number | boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  step?: string;
  autoComplete?: string;
  readOnly?: boolean;
  disabled?: boolean;
  checked?: boolean;
}

function InputField({
  label,
  type = "text",
  name,
  value,
  onChange,
  error,
  required = false,
  placeholder,
  step,
  autoComplete,
  readOnly = false,
  disabled = false,
  checked = false,
}: InputFieldProps) {
  const { t } = useTranslation();
  return (
    <div className="form-group">
      <label className="input-label" htmlFor={name}>
        {label}:
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value as string | number | undefined}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        step={step}
        autoComplete={autoComplete}
        className="input-field"
        readOnly={readOnly}
        disabled={disabled}
        checked={checked}
      />
      {error && <p className="input-field-error">{t(error)}</p>}
    </div>
  );
}

export default InputField;
