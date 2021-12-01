import { css } from '@emotion/react';
import { FC } from 'react';
import { Avatar, Tooltip } from '../../atoms';
import {
  grey300,
  p13Regular,
  p13SemiBold,
  setCssVar,
  white,
} from '../../primitives';

type PermissionType = 'ADMIN' | 'READ' | 'WRITE';

interface NotebookUser {
  user: {
    id: string;
    name: string;
  };
  permission: PermissionType | null;
}

const defineUserRole = (permission: PermissionType | null) => {
  switch (permission) {
    case 'ADMIN':
      return 'Owner';
    case 'WRITE':
      return 'Can edit';
    default:
      return 'View only';
  }
};

export interface NotebookUsersProps {
  users: NotebookUser[];
}

export const NotebookUsers = ({
  users,
}: NotebookUsersProps): ReturnType<FC> => {
  return (
    <div css={{ display: 'flex' }}>
      {users.map((item) => (
        <Tooltip
          key={item.user.id}
          closeDelay={100}
          trigger={
            <div
              css={{
                width: '24px',
                height: '24px',
                cursor: 'default',
                marginLeft: '-6px',
              }}
            >
              <Avatar
                name={item.user.name}
                greyedOut={item.permission !== 'ADMIN'}
              />
            </div>
          }
        >
          <div css={{ textAlign: 'center' }}>
            <p
              css={css(p13SemiBold, {
                ...setCssVar('currentTextColor', white.rgb),
                paddingBottom: '3px',
              })}
            >
              {item.user.name}
            </p>
            <p
              css={css(p13Regular, {
                ...setCssVar('currentTextColor', grey300.rgb),
              })}
            >
              {defineUserRole(item.permission)}
            </p>
          </div>
        </Tooltip>
      ))}
    </div>
  );
};
