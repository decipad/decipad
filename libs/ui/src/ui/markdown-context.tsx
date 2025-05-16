import React, { createContext, useCallback, useContext, useState } from 'react';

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
}: MarkdownFormProviderProps) {
  const [values, setValues] =
    useState<Record<string, string | string[]>>(initialValues);

  const setValue = useCallback((key: string, value: string | string[]) => {
    setValues((prevValues) => ({
      ...prevValues,
      [key]: value,
    }));
  }, []);

  const reset = useCallback(() => {
    setValues({});
  }, []);

  return (
    <MarkdownFormContext.Provider value={{ values, setValue, reset }}>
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
