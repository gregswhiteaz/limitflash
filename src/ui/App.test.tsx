import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { App } from './App';

it('App renders only the app root with its heading', () => {
  expect(renderToStaticMarkup(<App />)).toBe('<main id="app-root"><h1>LimitFlash</h1></main>');
});
