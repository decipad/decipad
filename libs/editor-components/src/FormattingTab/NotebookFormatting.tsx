import { useEditorController } from '@decipad/notebook-state';
import { useWriteOnBlur } from './proxy-fields/ProxyStringField';
import { NumberFormatting } from '@decipad/editor-types';
import { FormWrapper } from './FormWrapper';
import { Filters } from '../Filters';
import FormattingTabHeader from './FormattingTabHeader';
import { Notebook } from 'libs/ui/src/icons';
import { Input } from 'libs/ui/src/ui/input';
import { Label } from 'libs/ui/src/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from 'libs/ui/src/ui/select';

export interface NotebookFormattingProps {
  numberFormatting: NumberFormatting | undefined;
  setNumberFormatting: (formatting: NumberFormatting | undefined) => void;
}

const numberFormattingLabels: Record<NumberFormatting, string> = {
  automatic: 'Automatic',
  precise: 'Precise',
  financial: 'Financial',
  scientific: 'Scientific',
};

const numberFormattingOptions = Object.keys(
  numberFormattingLabels
) as NumberFormatting[];

export const NotebookFormatting = ({
  numberFormatting = 'automatic',
  setNumberFormatting,
}: NotebookFormattingProps) => {
  const editorController = useEditorController();
  const title = editorController.useTitle();

  const [value, setValue, { onFocus, onBlur, onSubmit }] = useWriteOnBlur(
    title ?? '',
    (newTitle) => editorController.setTitle(newTitle)
  );

  return (
    <>
      <FormattingTabHeader
        title="Notebook"
        icon={<Notebook className="w-5 h-5 text-slate-600" />}
        description="General formatting settings"
      />
      <FormWrapper>
        <div className="flex flex-col gap-2">
          <Label>Notebook title</Label>
          <Input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSubmit();
              }
            }}
          />
        </div>
        <Filters />
        <div className="flex flex-col gap-1">
          <Label htmlFor="proxy-dropdown-field" className="text-sm font-medium">
            Number formatting
          </Label>
          <Select
            value={numberFormatting}
            onValueChange={(newValue) => {
              setNumberFormatting(newValue as NumberFormatting);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {numberFormattingOptions.map((option) => (
                  <SelectItem value={option}>
                    {numberFormattingLabels[option]}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </FormWrapper>
    </>
  );
};
