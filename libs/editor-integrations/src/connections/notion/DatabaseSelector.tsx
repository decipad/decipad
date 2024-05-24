import { FC, useEffect, useState } from 'react';
import { ConnectionProps } from '../types';
import {
  assertInstanceOf,
  getExternalDataReqUrl,
  getExternalDataUrl,
  getNotionQueryDbLink,
} from '../../utils';
import { LoadingIndicator, MenuItem, MenuList } from '@decipad/ui';
import { Styles } from './styles';
import { CaretDown, CaretUp } from 'libs/ui/src/icons';
import { URLRunner } from '../../runners';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { importDatabases } from '@decipad/import';

const NotionPrivateDatabasesSelector: FC<ConnectionProps> = ({
  externalData: _externalData,
  runner,
  onRun,
}) => {
  assertInstanceOf(runner, URLRunner);
  if (_externalData == null) {
    throw new Error('Checked in comp above');
  }

  const [open, setOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const [databases, setDatabases] = useState<
    Array<{ id: string; name: string }>
  >([]);

  const [selectedDatabase, setSelectedDatabase] = useState<
    { id: string; name: string } | undefined
  >(undefined);

  const externalData = _externalData as ExternalDataSourceFragmentFragment;

  useEffect(() => {
    async function getDatabases() {
      setIsFetching(true);

      const notionDatabaseResponse = await fetch(
        getExternalDataReqUrl(externalData.id, 'getAllDatabases')
      );

      const notionDatabases = await notionDatabaseResponse.json();
      setDatabases(importDatabases(notionDatabases));
      setIsFetching(false);
    }

    getDatabases();
  }, [externalData.id]);

  const getTriggerChildren = () => {
    if (isFetching) {
      return <LoadingIndicator />;
    }

    if (selectedDatabase == null) {
      return 'Select Database';
    }

    if (selectedDatabase.name.length === 0) {
      return 'Unnamed Database';
    }

    return selectedDatabase.name;
  };

  if (databases.length === 0 && !isFetching) {
    return <p>No databases found.</p>;
  }

  return (
    <MenuList
      root
      dropdown
      open={open}
      onChangeOpen={(o) => {
        if (isFetching) return;
        setOpen(o);
      }}
      trigger={
        <Styles.Trigger>
          {getTriggerChildren()}

          {open ? <CaretUp /> : <CaretDown />}
        </Styles.Trigger>
      }
    >
      {databases.map((db) => (
        <MenuItem
          key={db.id}
          css={{ minWidth: '240px' }}
          onSelect={() => {
            setSelectedDatabase(db);

            runner.setUrl(
              getExternalDataUrl(externalData.id, {
                url: encodeURI(getNotionQueryDbLink(db.id)),
                method: 'POST',
              })
            );

            onRun();
          }}
        >
          {db.name.length > 0 ? db.name : 'Unnamed Database'}
        </MenuItem>
      ))}
    </MenuList>
  );
};

export const NotionPrivateDatabases: FC<ConnectionProps> = (props) => {
  if (props.externalData == null) {
    return null;
  }

  return <NotionPrivateDatabasesSelector {...props} />;
};
