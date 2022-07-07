import ReactDOMServer from 'react-dom/server';
import Notebook from '@decipad/app/notebooks/notebook/Notebook';

// cached tmpl
const raw = `<html>
<body>
  <div id=root></div>
  <script src=client.js></script>
</body>
</html>`;

// renders params
// - path: req.path
// - state: {}

interface RenderOptions {
  path: string;
  state: {};
}

export default function render(params: RenderOptions): string {
  const body = ReactDOMServer.renderToString(
    <Notebook path={params.path} state={params.state} />
  );
  const initialState = `
<div id="root">${body}</div>
<script>window.initialState=${JSON.stringify(params.state)}</script>`;
  return raw.replace('<div id="root"></div>', initialState);
}
