import { docs } from '@decipad/routing';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import md5 from 'md5';
import Gravatar from 'react-gravatar';
import { Button, TextareaField } from '../../atoms';
import {
  h1,
  p12Medium,
  p16Regular,
  cssVar,
  setCssVar,
  blue400,
  p10Regular,
  purple300,
} from '../../primitives';
import { AccountSetup } from '../../templates';
import model3 from './model3.png';
import authorInfo from './author_info.png';

const leftStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
});

const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
});

const compactGroupStyles = css(groupStyles, {
  gap: '8px',
});

const linkStyles = css({
  textDecoration: 'underline',
});

const blueLinkStyles = css({
  color: blue400.rgb,
});

const avatarStyles = css({
  position: 'relative',

  border: `1px solid ${cssVar('backgroundColor')}`,
  borderRadius: '8px',

  '& + &': {
    marginLeft: '-6px',
  },

  height: '40px',
  width: '40px',

  overflow: 'hidden',

  backgroundColor: purple300.rgb,
  '::before': {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',

    fontSize: '16px',

    content: 'attr(data-letter)',
  },
});

const gravatarStyles = css({
  position: 'absolute',
  zIndex: 2,
});

const inputStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const termsAndPrivacyStyles = css(
  p10Regular,
  setCssVar('currentTextColor', cssVar('weakerTextColor')),
  {}
);

const bottomStyles = css({
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  justifyContent: 'space-between',

  marginTop: '6px',
});

const stepStyles = css(
  p12Medium,
  setCssVar('currentTextColor', cssVar('weakerTextColor')),
  {
    flexGrow: 100,
    display: 'flex',
    justifyContent: 'end',
  }
);

const rightStyles = css({
  height: '100%',
  width: '100%',
  background: `no-repeat center/70% url('${authorInfo}'), no-repeat bottom right/80% url('${model3}')`,
});

interface AccountSetupFlow2Props {
  email: string;
  description?: string;
  onChangeDescription?: (newDescription: string) => void;
}

export const AccountSetupFlow3 = ({
  email,
  description = '',
  onChangeDescription = noop,
}: AccountSetupFlow2Props) => {
  return (
    <AccountSetup
      left={
        <div css={leftStyles}>
          <div css={groupStyles}>
            <h2 css={h1}>Create a new Profile</h2>
            <p css={p16Regular}>
              Add your account image. If you use{' '}
              <a
                css={blueLinkStyles}
                href="https://pt.gravatar.com/"
                target="_blank"
                rel="noreferrer"
              >
                gravatar.com
              </a>
              , we'll take your image from there, or you can upload it here
            </p>
            <div css={avatarStyles} data-letter={email[0].toUpperCase()}>
              <Gravatar
                css={gravatarStyles}
                md5={md5(email, { encoding: 'binary' })}
                default={'blank'}
              />
            </div>
          </div>
          <div css={compactGroupStyles}>
            <label css={inputStyles}>
              <span>To start, what's your name?</span>
              <TextareaField
                onChange={onChangeDescription}
                value={description}
                placeholder="Share something about yourself"
              />
            </label>
            <p css={termsAndPrivacyStyles}>
              By continuing, you agreed to our{' '}
              <a
                css={linkStyles}
                href={docs({}).page({ name: 'terms' }).$}
                target="_blank"
                rel="noreferrer"
              >
                Terms of Service
              </a>{' '}
              &{' '}
              <a
                css={linkStyles}
                href={docs({}).page({ name: 'privacy' }).$}
                target="_blank"
                rel="noreferrer"
              >
                Privacy policy
              </a>
            </p>
          </div>
          <div css={bottomStyles}>
            <Button type="primaryBrand">Create Profile</Button>
            <Button type="secondary">Back</Button>
            <span css={stepStyles}>02 of 02</span>
          </div>
        </div>
      }
      right={<div css={rightStyles}></div>}
    />
  );
};
