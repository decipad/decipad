/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import {
  FloatingLinkUrlInput,
  LinkOpenButton,
  useFloatingLinkEdit,
  useFloatingLinkEditState,
  useFloatingLinkInsert,
  useFloatingLinkInsertState,
} from '@udecode/plate-link';
import {
  flip,
  offset,
  UseVirtualFloatingOptions,
} from '@udecode/plate-floating';
import { cssVar } from '../primitives/index';
import { plateButtonCss } from '../styles/floating';
import { Icons } from './icons';

const floatingOptions: UseVirtualFloatingOptions = {
  placement: 'bottom-start',
  middleware: [
    offset(12),
    flip({
      padding: 12,
      fallbackPlacements: ['bottom-end', 'top-start', 'top-end'],
    }),
  ],
};

const IconWrapper = styled.div`
  display: flex;
  padding-left: 8px;
  padding-right: 8px;
  align-items: center;
  color: ${cssVar('textDisabled')};
`;

const InputWrapper = styled.div`
  display: flex;
  padding-top: 8px;
  padding-bottom: 8px;
  align-items: center;
`;

const inputCss = css`
  padding: 0;
  background-color: transparent;
  font-size: 14px;
  margin-right: 8px;
  flex-grow: 1;
  height: 32px;
  border-style: none;
  line-height: 20px;

  :focus {
    outline: none;
  }
`;

export const floatingLinkRootCss = css`
  background: ${cssVar('backgroundMain')};
  border: 1px solid ${cssVar('borderDefault')};
  z-index: 20 !important;
  border-radius: 6px;
`;

const VerticalDivider = () => (
  <div
    css={css`
      margin-left: 0.5rem;
      margin-right: 0.5rem;
      background-color: ${cssVar('backgroundHeavy')};
      width: 1px;
      height: 1.25rem;
    `}
  />
);

const buttonCss = css`
  display: inline-flex;
  position: relative;
  padding: 4px 10px;
  text-align: center;
  justify-content: center;
  align-items: center;
  max-width: 100%;
  font-weight: 500;
  border-width: 0;
  cursor: pointer;
  background-color: ${cssVar('backgroundMain')};

  :hover {
    background-color: ${cssVar('backgroundSubdued')};
  }
  :active {
    background-color: ${cssVar('backgroundSubdued')};
  }

  font-family: inherit;
  font-size: 14px;
  border-radius: 3px;

  color: inherit;

  :active {
    color: inherit;
  }

  :visited {
    color: inherit;
  }
`;

const iconButtonCss = [
  plateButtonCss,
  css`
    padding: 4px;
    background-color: ${cssVar('backgroundMain')};

    :hover {
      background-color: ${cssVar('backgroundSubdued')};
    }
    :active {
      background-color: ${cssVar('backgroundSubdued')};
    }
  `,
];

export const LinkFloatingToolbar = () => {
  const insertState = useFloatingLinkInsertState({
    floatingOptions: {
      ...floatingOptions,
    },
  });

  const {
    props: insertProps,
    ref: insertRef,
    hidden,
    textInputProps,
  } = useFloatingLinkInsert(insertState);

  const editState = useFloatingLinkEditState({
    floatingOptions: {
      ...floatingOptions,
    },
  });
  const {
    props: editProps,
    ref: editRef,
    editButtonProps,
    unlinkButtonProps,
  } = useFloatingLinkEdit(editState);

  if (hidden) return null;

  const input = (
    <div
      css={css`
        display: flex;
        flex-direction: column;
        width: 330px;
      `}
    >
      <InputWrapper>
        <IconWrapper>
          <Icons.link width={18} />
        </IconWrapper>

        <FloatingLinkUrlInput css={inputCss} placeholder="Paste link" />
      </InputWrapper>

      <div
        css={css`
          background-color: ${cssVar('backgroundHeavy')};
          height: 1px;
        `}
      />

      <InputWrapper>
        <IconWrapper>
          <Icons.text width={18} />
        </IconWrapper>
        <input
          css={inputCss}
          placeholder="Text to display"
          {...textInputProps}
        />
      </InputWrapper>
    </div>
  );

  const editContent = !editState.isEditing ? (
    <div
      css={css`
        display: flex;
        padding: 4px 8px;
        flex-direction: row;
        align-items: center;
        width: auto;
      `}
    >
      <button type="button" css={buttonCss} {...editButtonProps}>
        Edit
      </button>

      <VerticalDivider />

      <button type="button" css={iconButtonCss} {...unlinkButtonProps}>
        Unlink
      </button>

      <VerticalDivider />

      <LinkOpenButton css={iconButtonCss}>Open</LinkOpenButton>
    </div>
  ) : (
    input
  );

  return (
    <>
      <div css={floatingLinkRootCss} ref={insertRef} {...insertProps}>
        {input}
      </div>

      <div
        css={[
          floatingLinkRootCss,
          css`
            width: auto;
          `,
        ]}
        ref={editRef}
        {...editProps}
      >
        {editContent}
      </div>
    </>
  );
};
