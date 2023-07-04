import { FC, useCallback } from 'react';
import { SegmentButtons } from '../../atoms';
import { Formula, Plus } from '../../icons';
import { SelectedTab } from '../../organisms/EditorSidebar/types';
import { sidebarSegmentButtonsStyles, sidebarToggleStyles } from './styles';
import { EditorSidebarToggleProps } from './types';

export const EditorSidebarToggle: FC<EditorSidebarToggleProps> = ({
  sidebarOpen,
  sidebarTab,
  setSidebarTab,
  setSidebarOpen,
}) => {
  const sidebarToggleWrapperStyles = sidebarSegmentButtonsStyles(sidebarOpen);

  const toggleOpen = useCallback(() => {
    setSidebarOpen(!sidebarOpen);
  }, [setSidebarOpen, sidebarOpen]);

  const onClickFor = useCallback(
    (forTab: SelectedTab) => {
      if (!sidebarOpen) {
        toggleOpen();
        setSidebarTab(forTab);
      } else if (sidebarTab === forTab) {
        toggleOpen();
      } else {
        setSidebarTab(forTab);
      }
    },
    [setSidebarTab, sidebarOpen, sidebarTab, toggleOpen]
  );

  return (
    <div css={sidebarToggleWrapperStyles}>
      <SegmentButtons
        lastBorder={false}
        side={'left'}
        buttons={[
          {
            children: (
              <div css={sidebarToggleStyles}>
                <Plus />
              </div>
            ),
            tooltip: 'Add new block',
            testId: 'blocks',
            visible: true,
            disabled: false,
            selected: sidebarOpen && sidebarTab === 'block',
            onClick: () => onClickFor('block'),
          },
          {
            children: (
              <div css={sidebarToggleStyles}>
                <Formula />
              </div>
            ),
            tooltip: 'Re-use formulas & numbers',
            testId: 'variables',
            visible: true,
            disabled: false,
            selected: sidebarOpen && sidebarTab === 'variable',
            onClick: () => onClickFor('variable'),
          },
        ]}
      />
    </div>
  );
};
