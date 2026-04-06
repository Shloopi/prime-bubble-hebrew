import { useState } from "react";

export function useFormState(initialValues) {
  const [values, setValues] = useState(initialValues);

  const updateField = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
  };

  const bindField = (name) => ({
    name,
    value: values[name],
    onChange: (event) => updateField(name, event.target.value),
  });

  const reset = (nextValues = initialValues) => {
    setValues(nextValues);
  };

  return { values, setValues, updateField, bindField, reset };
}
