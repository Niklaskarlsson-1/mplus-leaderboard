import { useId, type ReactNode } from 'react';

interface Props<T extends string> {
  legend: string;
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
}

/**
 * Välj ett av flera alternativ. Riktiga radioknappar som ser ut som knappar,
 * så att piltangenter och skärmläsare fungerar utan egen kod.
 */
export function Choice<T extends string>({ legend, options, value, onChange }: Props<T>) {
  const name = useId();
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div className="choice-options">
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
