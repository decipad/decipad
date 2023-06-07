import { useEffect, useState } from 'react';

export type RemoteData<T> =
  | {
      status: 'not asked';
    }
  | {
      status: 'loading';
    }
  | {
      status: 'success';
      result: T;
    }
  | {
      status: 'error';
      error: string;
    };

type Endpoints = {
  'generate-sql': {
    endpoint: `/api/ai/generate-sql/${string}`;
    body: string;
    response: {
      completion: string;
    };
  };
  'rewrite-paragraph': {
    endpoint: `/api/ai/rewrite-paragraph`;
    body: {
      prompt: string;
      paragraph: string;
    };
    response: {
      completion: string;
    };
  };
};
const notAsked = Symbol('not asked');

export const useRdFetch = <Name extends keyof Endpoints>(
  url: Endpoints[Name]['endpoint']
) => {
  type Endpoint = Endpoints[Name];
  type Response = Endpoint['response'];
  type Body = Endpoint['body'];

  const [body, setBody] = useState<Body | typeof notAsked>(notAsked);
  const [rd, setRd] = useState<RemoteData<Response>>({
    status: 'not asked',
  });

  useEffect(() => {
    if (body === notAsked || rd.status === 'loading') {
      return;
    }
    setRd({ status: 'loading' });
    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
      .then(async (res) => {
        let result: Response;
        try {
          result = await res.json();
        } catch (e) {
          console.error(e);
          console.error('result', res);
          setRd({ status: 'error', error: 'Something went wrong' });
          return;
        }

        setRd({ status: 'success', result });
      })
      .catch((error) => {
        console.error(error);
        setRd({ status: 'error', error });
      });
  }, [url, body, rd.status]);

  return [rd, setBody] as const;
};
