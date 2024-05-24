import { FC, useEffect, useState } from 'react';
import { ConnectionProps } from '../types';
import { useNotionConnectionStore } from '@decipad/react-contexts';
import {
  assertInstanceOf,
  getExternalDataReqUrl,
  getExternalDataUrl,
  getNotionQueryDbLink,
} from '../../utils';
import { importDatabases } from '@decipad/import';
import { LoadingIndicator, MenuItem, MenuList } from '@decipad/ui';
import { Styles } from './styles';
import { CaretDown, CaretUp } from 'libs/ui/src/icons';
import { URLRunner } from '../../runners';

const NotionPrivateDatabasesSelector: FC<ConnectionProps> = (props) => {
  const [open, setOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const [
    _externalDataId,
    databaseName,
    availableDatabases,
    lastFetched,
    setter,
    dbId,
  ] = useNotionConnectionStore((s) => [
    s.ExternalDataId,
    s.DatabaseName,
    s.AvailableDatabases,
    s.lastFetchedDatabasesFor,
    s.Set,
    s.DatabaseId,
  ]);

  if (_externalDataId == null) {
    throw new Error('Should be checked in parent component');
  }

  const externalDataId = _externalDataId;

  useEffect(() => {
    if (dbId == null) return;

    assertInstanceOf(props.runner, URLRunner);

    props.runner.setUrl(
      getExternalDataUrl(externalDataId, {
        url: encodeURI(getNotionQueryDbLink(dbId)),
        method: 'POST',
      })
    );
  }, [dbId, externalDataId, props.runner]);

  useEffect(() => {
    async function getDatabases() {
      setIsFetching(true);

      const notionDatabaseResponse = await fetch(
        getExternalDataReqUrl(externalDataId, 'getAllDatabases')
      );

      const notionDatabases = await notionDatabaseResponse.json();
      setter({
        AvailableDatabases: importDatabases(notionDatabases),
        lastFetchedDatabasesFor: externalDataId,
      });

      setIsFetching(false);
    }

    const hasFetchedForExternalData =
      lastFetched != null && lastFetched === externalDataId;

    if (!isFetching && !hasFetchedForExternalData) {
      getDatabases();
    }
  }, [setter, externalDataId, lastFetched, isFetching]);

  const getTriggerChildren = () => {
    if (isFetching) {
      return <LoadingIndicator />;
    }

    if (databaseName == null) {
      return 'Select Database';
    }

    if (databaseName != null && databaseName.length === 0) {
      return 'Unnamed Database';
    }

    return databaseName;
  };

  if (availableDatabases.length === 0 && !isFetching) {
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
      {availableDatabases.map((db) => (
        <MenuItem
          key={db.id}
          css={{ minWidth: '240px' }}
          onSelect={() => {
            setter({
              DatabaseId: db.id,
              DatabaseName: db.name,
              NotionDatabaseUrl: getExternalDataUrl(externalDataId, {
                url: encodeURI(getNotionQueryDbLink(db.id)),
                method: 'POST',
              }),
            });

            assertInstanceOf(props.runner, URLRunner);

            props.runner.setUrl(
              getExternalDataUrl(externalDataId, {
                url: encodeURI(getNotionQueryDbLink(db.id)),
                method: 'POST',
              })
            );

            props.onRun();
          }}
        >
          {db.name.length > 0 ? db.name : 'Unnamed Database'}
        </MenuItem>
      ))}
    </MenuList>
  );
};

export const NotionPrivateDatabases: FC<ConnectionProps> = (props) => {
  const externalDataId = useNotionConnectionStore((s) => s.ExternalDataId);

  if (externalDataId == null) {
    return null;
  }

  return <NotionPrivateDatabasesSelector {...props} />;
};
