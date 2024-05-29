/* eslint decipad/css-prop-named-variable: 0 */
import { useEnterListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { Close, Play } from '../../icons';
import {
  cssVar,
  mobileQuery,
  p15Medium,
  p16Medium,
  smallestMobile,
} from '../../primitives';
import { closeButtonStyles } from '../../styles/buttons';
import {
  Button,
  TextAndIconButton,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '../../shared';

type Stages = 'pick-integration' | 'connect' | 'map';

type WrapperIntegrationModalDialogProps = Readonly<{
  children: ReactNode;

  // To be displayed at the top of the modal
  title: string;

  // Short human readable type of the integration.
  connectionTabLabel: string;

  // Tabs at the top of the modal
  tabStage: Stages;
  onTabClick: (_: Stages) => void;

  // Control buttons
  onBack: () => void;
  onContinue: () => void;

  // Run the integration (some don't have this)
  onRun: () => void;

  // Close the panel.
  onClose: () => void;

  // REFACTOR: inject a run button instead?
  hideRunButton?: boolean;
  disableRunButton?: boolean;

  // Top Right panel for specific actions.
  actionMenu: ReactNode;

  // Display above the run and back button to show some extra information.
  infoPanel: ReactNode;
}>;

export const WrapperIntegrationModalDialog: FC<
  WrapperIntegrationModalDialogProps
> = ({
  title,
  onContinue,
  onBack,
  tabStage,
  onTabClick,
  onClose,
  onRun,
  children,
  connectionTabLabel,

  hideRunButton = false,
  disableRunButton = false,

  actionMenu,
  infoPanel,
}) => {
  useEnterListener(() => {
    switch (tabStage) {
      case 'connect':
        onRun();
        return;
      case 'map':
        onContinue();
    }
  });

  const tabs = (
    <TabsRoot
      defaultValue={tabStage}
      onValueChange={(newValue) => {
        onTabClick(newValue as Stages);
      }}
    >
      <TabsList>
        <TabsTrigger
          name="connect"
          trigger={{
            label: connectionTabLabel,
            disabled: false,
          }}
        />
        <TabsTrigger
          name="map"
          trigger={{
            label: 'Preview',
            disabled: false,
          }}
        />
      </TabsList>
    </TabsRoot>
  );

  return (
    <div css={intWrapperStyles}>
      <div css={titleWrapperStyles}>
        <div css={titleStyles}>{title}</div>
        <div css={iconStyles}>
          <div role="button" css={closeButtonStyles} onClick={onClose}>
            <Close />
          </div>
        </div>
      </div>
      <div css={tabsBarStyles}>
        <div>{tabs}</div>
        <div css={rightButtonsContainerStyles}>{actionMenu}</div>
      </div>
      <div css={allChildrenStyles(tabStage)}>{children}</div>
      <section>{infoPanel}</section>
      <div css={bottomBarStyles}>
        <div css={[connectStyles, buttonWrapperStyles]}>
          <Button
            type={'primary'}
            disabled={false /* TODO */}
            onClick={onContinue}
            testId="integration-modal-continue"
          >
            Continue
          </Button>
        </div>
        <div css={buttonWrapperStyles}>
          <Button type="tertiaryAlt" onClick={onBack}>
            Back
          </Button>
        </div>
        {!hideRunButton && (
          <TextAndIconButton
            text="Run"
            size="normal"
            iconPosition="left"
            color="brand"
            onClick={onRun}
            disabled={disableRunButton}
          >
            <Play />
          </TextAndIconButton>
        )}
      </div>
    </div>
  );
};

const buttonWrapperStyles = css({
  button: {
    height: '32px',
  },
});

const intWrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '740px',
  height: '662px',
  maxHeight: 'calc(100vh - 40px)',
  padding: '32px',
  gap: '20px',

  border: `1px solid ${cssVar('backgroundDefault')}`,
  borderRadius: '24px',

  backgroundColor: cssVar('backgroundMain'),
  [mobileQuery]: { width: smallestMobile.landscape.width },

  section: {
    width: '100%',
  },
});

const titleWrapperStyles = css(p15Medium, {
  color: cssVar('textDefault'),
  height: '30px',

  width: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'end',
});

const titleStyles = css([
  p16Medium,
  {
    color: cssVar('textHeavy'),
    lineHeight: '30px',
    flexShrink: 0,
    paddingLeft: '5px',
    paddingRight: '15px',
  },
]);

const iconStyles = css({
  marginLeft: 'auto',

  height: '30px',
  width: '100%',

  display: 'flex',
  alignItems: 'center',
  justifyContent: 'end',

  div: {
    width: '16px',
    height: '16px',
  },
});

const childrenStyles = css({
  width: '100%',
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
});

const firstChildrenStyle = css({});

const mapChildrenStyles = css({
  overflow: 'auto',
  height: '100%',
});

export const dividerStyles = css({
  width: '100%',
  border: `1px solid ${cssVar('backgroundDefault')}`,
  borderRadius: '4px',
});

const bottomBarStyles = css({
  width: '100%',
  justifyContent: 'flex-start',
  alignItems: 'center',
  marginTop: 'auto',
  display: 'flex',
  gap: '8px',
});

const connectStyles = css({
  display: 'flex',
  gap: '20px',
});

const tabsBarStyles = css({
  display: 'flex',
  width: '100%',
  justifyContent: 'space-between',
  alignItems: 'center',
});

const rightButtonsContainerStyles = css({
  display: 'flex',
  gap: 10,
  alignItems: 'center',
});

const allChildrenStyles = (tabStage: string) =>
  css(
    childrenStyles,
    tabStage === 'connect' && firstChildrenStyle,
    tabStage === 'map' && mapChildrenStyles
  );
