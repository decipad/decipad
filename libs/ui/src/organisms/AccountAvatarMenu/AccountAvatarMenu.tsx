import { FC, useState } from 'react';
import { AccountMenu } from '..';
import { AccountAvatar } from '../../molecules';

export interface AccountAvatarMenuProps {
  name: string;
  email: string;
  onLogout?: () => void;
}

export const AccountAvatarMenu = ({
  name,
  email,
  onLogout,
}: AccountAvatarMenuProps): ReturnType<FC> => {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div css={{ position: 'relative' }}>
      <AccountAvatar
        menuOpen={menuOpen}
        name={name}
        onClick={() => setMenuOpen(!menuOpen)}
      />
      {menuOpen && (
        <div
          css={{
            position: 'absolute',
            minWidth: '120px',
            width: 'max-content',
            maxWidth: '50vw',
            top: 'calc(100% + 8px)',
            right: 0,
            zIndex: 999,
          }}
        >
          <AccountMenu name={name} email={email} onLogout={onLogout} />
        </div>
      )}
    </div>
  );
};
