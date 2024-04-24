import type { PlateComponent } from '@decipad/editor-types';
import { ELEMENT_DROPDOWN } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { DropdownMenu, WidgetDisplay } from '@decipad/ui';
import { useDropdown } from '../hooks/useDropdown';
import { useVariableEditorContext } from './VariableEditorContext';

export const Dropdown: PlateComponent = ({ attributes, element, children }) => {
  assertElementType(element, ELEMENT_DROPDOWN);

  const readOnly = useIsEditorReadOnly();

  const {
    dropdownOpen,
    setDropdownOpen,
    dropdownIds,
    addOption,
    removeOption,
    editOption,
    execute,
  } = useDropdown(element);
  const { scenarioExpression, setScenarioExpression } =
    useVariableEditorContext();
  return (
    <div
      {...attributes}
      contentEditable={false}
      id={element.id}
      aria-roledescription="dropdown-open"
    >
      <DropdownMenu
        open={dropdownOpen}
        setOpen={setDropdownOpen}
        isReadOnly={readOnly}
        groups={
          readOnly
            ? dropdownIds.filter((elem) => !elem.group?.includes('Table'))
            : dropdownIds
        }
        addOption={addOption}
        onRemoveOption={removeOption}
        onEditOption={editOption}
        onExecute={(selected) => {
          if (scenarioExpression != null) {
            setScenarioExpression(selected.item);
            setDropdownOpen(false);
          } else {
            execute(selected);
          }
        }}
        isEditingAllowed={!readOnly && !element.smartSelection}
      >
        <WidgetDisplay
          openMenu={dropdownOpen}
          setOpenMenu={setDropdownOpen}
          readOnly={readOnly}
          allowOpen
        >
          {scenarioExpression == null ? children : scenarioExpression}
        </WidgetDisplay>
      </DropdownMenu>
    </div>
  );
};
