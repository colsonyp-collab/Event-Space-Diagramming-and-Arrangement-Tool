const path = require('path');
const { pathToFileURL } = require('url');
const { expect } = require('@playwright/test');

const PAGE = pathToFileURL(path.join(__dirname, '..', 'web', 'index.html')).href;

/** Opens the planner with a local copy of Three.js, so no test depends on the network. */
async function openPlanner(page) {
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e)));
  await page.route('**/*', (route) => {
    const url = route.request().url();
    const three = url.split('three@0.128.0/')[1];
    if (three) {
      return route.fulfill({
        path: path.join(__dirname, '..', 'node_modules', 'three', three),
        contentType: 'text/javascript',
      });
    }
    return url.startsWith('file:') ? route.continue() : route.abort();
  });
  await page.goto(PAGE);
  await expect(page.locator('#view canvas')).toBeVisible();
}

/** The layout as the planner last saved it. */
const layout = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('eventspace.current')));

async function setField(page, id, value) {
  await page.fill(id, String(value));
  await page.press(id, 'Tab');
}

async function setRoom(page, width, length) {
  await setField(page, '#rw', width);
  await setField(page, '#rd', length);
}

const setup = (page, name) => page.click(`[data-p="${name}"]`);
const add = (page, type) => page.click(`[data-t="${type}"]`);
const seats = async (page) => Number(await page.innerText('#seats'));

module.exports = { openPlanner, layout, setField, setRoom, setup, add, seats };
