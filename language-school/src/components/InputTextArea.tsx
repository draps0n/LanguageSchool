import type { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";

interface InputTextAreaProps {
  label: string;
  name?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readOnly?: boolean;
  error?: string;
  rows?: string | number;
  placeholder?: string;
  required?: boolean;
}

function InputTextArea({
  label,
  name,
  value,
  onChange,
  readOnly,
  error,
  rows,
  placeholder,
}: InputTextAreaProps) {
  const { t } = useTranslation();
  return (
    <div className="form-group">
      <label className="input-label" htmlFor={name}>
        {label}:
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        placeholder={placeholder}
        rows={rows as number | undefined}
        style={{
          width: "100%",
          padding: "0.5rem",
          borderRadius: "4px",
          border: "1px solid #ccc",
          resize: "none",
        }}
      ></textarea>
      {error && <p className="input-field-error">{t(error)}</p>}
    </div>
  );
}

export default InputTextArea;
