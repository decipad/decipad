import { html, HttpRequest, HttpResponse } from '@architect/functions';
import render from '../../render';

function route(req: HttpRequest, res: HttpResponse) {
  const path = req._url('/');
  const state = {
    loggedIn: req.session.account,
  };
  res({ html: render({ path, state }) });
}

exports.handler = html.get(route);
