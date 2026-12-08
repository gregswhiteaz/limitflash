import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { App } from './App';

it('App renders the app root with its heading, the rank Novice and the Learn and Basic drill and Advanced drill and Focus drill and Chart and Progress and Settings entries and best rank Novice', () => {
  expect(renderToStaticMarkup(<App />)).toBe(
    '<main id="app-root"><h1>LimitFlash</h1><p class="home-rank"><span>Current rank: <strong data-part="rank">Novice</strong></span><span aria-hidden="true"> · </span><span>Best: <strong data-part="best-rank">Novice</strong></span></p><nav aria-label="Activities"><ul class="home-entries"><li><a href="#/learn" aria-describedby="home-start-here">Learn</a><span id="home-start-here" class="start-here">Start here</span></li><li><a href="#/basic">Basic drill</a></li><li><a href="#/advanced">Advanced drill</a></li><li><a href="#/focus">Focus drill</a></li><li><a href="#/chart">Chart</a></li><li><a href="#/progress">Progress</a></li><li><a href="#/settings">Settings</a></li></ul></nav></main>',
  );
});
