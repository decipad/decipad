import { GSheetRunner, Runner } from '@decipad/notebook-tabs';
import { Input, Toggle } from '@decipad/ui';
import {
  Code,
  Csv,
  GSheets,
  MySql,
  Notion,
} from 'libs/compute-backend-js/src/wasm/compute_backend';
import { FC, useState } from 'react';

type OptionUnion = Csv & MySql & Code & Notion & GSheets;
const ImportKeyNames: {
  [K in keyof OptionUnion]: string | { label: string; placeholder: string };
} = {
  isFirstHeaderRow: 'Use first row as header',
  range: { label: 'Input cell range (optional)', placeholder: 'e.g. A1:D40' },
};
const ImportKeyTypes: { [K in keyof OptionUnion]: string } = {
  isFirstHeaderRow: 'boolean',
  range: 'range',
};
const ImportKeyOrder: { [K in keyof OptionUnion]: number } = {
  range: 1,
  isFirstHeaderRow: 5,
};

// TODO: add spreadsheet url here.
// Notion will have the same treatmenmt

type OptionProps = {
  value: any;
  label: string;
  placeholder?: string;
  onChange: (
    val: any,
    newRunnerOptions?: Record<string, any>,
    valid?: boolean
  ) => void;
};

type ImporterOptionsType = {
  [kind: string]: FC<OptionProps> | undefined;
};

const ImporterOptions: ImporterOptionsType = {
  boolean: ({ onChange, value, label }) => {
    return (
      <Toggle
        variant="small-switch"
        active={value}
        label={label}
        onChange={onChange}
      />
    );
  },
  string: ({ onChange, value, label, placeholder }) => {
    return (
      <Input
        variant="small"
        value={value}
        label={label}
        placeholder={placeholder}
        onChange={onChange}
      />
    );
  },
  range: ({ onChange, value, label, placeholder }) => {
    return (
      <Input
        variant="small"
        value={value}
        label={label}
        placeholder={placeholder}
        pattern="([A-z]+\d+):([A-z]+\d+)"
        onChange={(e) => {
          const newValue = e.currentTarget.value.toUpperCase();
          const range = GSheetRunner.parseRange(newValue);
          onChange(
            range ?? value,
            { range: newValue },
            e.currentTarget.checkValidity()
          );
        }}
      />
    );
  },
} as const;

export const SidebarPreviewActions: FC<{
  runner: Runner;
  onRun: () => void;
}> = ({ runner, onRun }) => {
  const [options, setOptions] = useState(runner.options.importer);
  debugger;

  return (
    <>
      {Object.entries(options)
        .sort(
          ([k1, _v1], [k2, _v2]) =>
            ImportKeyOrder[k1 as keyof OptionUnion] -
            ImportKeyOrder[k2 as keyof OptionUnion]
        )
        .map(([k, v]) => {
          const InputComponent =
            ImporterOptions[ImportKeyTypes[k as keyof OptionUnion]];
          if (!InputComponent) return <></>;
          const txt = ImportKeyNames[k as keyof typeof ImportKeyNames] ?? k;
          const label = typeof txt === 'string' ? txt : txt.label;
          const placeholder =
            typeof txt === 'string' ? undefined : txt.placeholder;
          return (
            <InputComponent
              key={k}
              label={label}
              placeholder={placeholder}
              value={v}
              onChange={(importerVal, runnerVal, valid = true) => {
                const newImporter = { ...options, [k]: importerVal };
                setOptions(newImporter);
                runner.setOptions({
                  importer: newImporter,
                  runner: runnerVal && {
                    ...runner.options.runner,
                    ...runnerVal,
                  },
                });

                // TODO: what about invalid? should propagate error upwards.
                if (valid) onRun();
              }}
            />
          );
        })}
    </>
  );
};
