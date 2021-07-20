import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { SyncStatus, ReplicationStatus } from '../types';

const ignoredSyncStatuses = [
  SyncStatus.Errored,
  SyncStatus.Unknown,
  SyncStatus.RemoteChanged,
  SyncStatus.Reconciling,
];

export function syncStatusToReplicationStatus(
  syncStatus: Observable<SyncStatus>
): Observable<ReplicationStatus> {
  return syncStatus.pipe(
    filter(notRelevant),
    map((state: SyncStatus) =>
      state === SyncStatus.Reconciled
        ? ReplicationStatus.SavedRemotely
        : ReplicationStatus.NeedsRemoteSave
    )
  );
}

function notRelevant(state: SyncStatus): boolean {
  return ignoredSyncStatuses.indexOf(state) === -1;
}
