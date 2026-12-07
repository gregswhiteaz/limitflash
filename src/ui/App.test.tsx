import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { App } from './App';

it('App renders the app root with its heading, the rank Novice and the Learn and Basic drill and Advanced drill and Chart and Progress entries', () => {
  expect(renderToStaticMarkup(<App />)).toBe(
    '<main id="app-root"><h1>LimitFlash</h1><p class="home-rank">Current rank: <strong data-part="rank">Novice</strong></p><nav aria-label="Activities"><ul class="home-entries"><li><a href="#/learn" aria-describedby="home-start-here">Learn</a><span id="home-start-here" class="start-here">Start here</span></li><li><a href="#/basic">Basic drill</a></li><li><a href="#/advanced">Advanced drill</a></li><li><a href="#/chart">Chart</a></li><li><a href="#/progress">Progress</a></li></ul></nav></main>',
  );
});
