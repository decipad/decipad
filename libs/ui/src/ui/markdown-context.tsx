import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

interface MarkdownFormContextProps {
  values: Record<string, string | string[]>;
  setValue: (key: string, value: string | string[]) => void;
  reset: () => void;
}

const MarkdownFormContext = createContext<MarkdownFormContextProps | undefined>(
  undefined
);

interface MarkdownFormProviderProps {
  children: React.ReactNode;
  initialValues?: Record<string, string>;
  onChange?: (values: Record<string, string>) => void;
}

export function MarkdownFormProvider({
  children,
  initialValues = {},
  onChange,
}: MarkdownFormProviderProps) {
  const [values, setValues] =
    useState<Record<string, string | string[]>>(initialValues);
  console.log('🚀 ~ values:', values);

  const setValue = useCallback((key: string, value: string | string[]) => {
    console.log('🚀 ~ setValue ~ key, value:', key, value);
    setValues((prevValues) => ({
      ...prevValues,
      [key]: value,
    }));
  }, []);

  const reset = useCallback(() => {
    setValues({});
  }, []);

  // Notify parent component when values change
  // useEffect(() => {
  //   console.log('🚀 ~ useEffect ~ values:', values);
  //   if (onChange) {
  //     onChange(values);
  //   }
  // }, [values, onChange]);

  const getValues = useCallback(() => {
    console.log('🚀 ~ getValues ~ values:', values);
    return values;
  }, [values]);

  return (
    <MarkdownFormContext.Provider
      value={{ values, getValues, setValue, reset }}
    >
      {children}
    </MarkdownFormContext.Provider>
  );
}

export function useMarkdownForm() {
  const context = useContext(MarkdownFormContext);
  if (context === undefined) {
    throw new Error(
      'useMarkdownForm must be used within a MarkdownFormProvider'
    );
  }
  return context;
}
