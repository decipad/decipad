/* eslint-disable no-underscore-dangle */
import { Client } from 'knex';
import { BigQuery, BigQueryDate } from '@google-cloud/bigquery';

export interface BigQueryJob {
  cancel(): Promise<void>;
  getQueryResults(options: { autoPaginate: boolean }): Promise<[any[], any]>;
}

export interface BigQueryConnection {
  driver: BigQuery;
  job?: BigQueryJob;
}

export class BigQueryClient extends Client {
  dialect = 'bigquery';
  driverName = 'bigquery';
  canCancelQuery = true;
  bigQueryTypes = {
    date: BigQueryDate,
  };

  driver = new BigQuery(this.connectionSettings);

  acquireRawConnection() {
    return Promise.resolve({
      driver: this.driver,
      job: null,
    });
  }

  validateConnection() {
    return Promise.resolve(true);
  }

  destroyRawConnection(connection: BigQueryConnection) {
    return this.cancelJob(connection);
  }

  private cancelJob(connection: BigQueryConnection) {
    if (connection.job == null) {
      return Promise.resolve();
    }
    const cancelJobRequest = connection.job.cancel();
    connection.job = null;
    return cancelJobRequest;
  }

  async _query(connection: BigQueryConnection, obj) {
    const queryConfig = {
      ...obj.options,
      query: obj.sql,
      params: obj.bindings,
    };

    return this.createJob(connection, queryConfig)
      .then((conn) => this.getJobResults(conn, obj))
      .catch((err) => {
        this.cancelJob(connection);
        throw err;
      });
  }

  private createJob(connection: BigQueryConnection, queryConfig) {
    return Promise.resolve(
      connection.driver.createQueryJob(queryConfig).then((res) => {
        connection.job = res[0];
        return connection;
      })
    );
  }

  getJobResults(connection, obj) {
    return connection.job
      .getQueryResults({ autoPaginate: false })
      .then((res) => {
        obj.response = res[0];
        connection.job = null;
        return obj;
      });
  }

  processResponse(obj) {
    for (const row of obj.response) {
      for (const key of Object.keys(row)) {
        if (row[key] !== null) {
          row[key] = this.formatResponseValue(row[key]);
        }
      }
    }
    return obj.response;
  }

  formatResponseValue(value) {
    switch (value.constructor) {
      case this.bigQueryTypes.date:
        return new Date(value.value);
      default:
        return value;
    }
  }
}
