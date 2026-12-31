const { test, expect } = require('@playwright/test');
const { openPlanner, layout, setField, setRoom, setup, add, seats } = require('./helpers');

test.beforeEach(({ page }) => openPlanner(page));
test.afterEach(({ page }) => expect(page.errors).toEqual([]));

const SETUPS = ['Banquet', 'Workshop', 'Talk', 'Kids event'];

for (const [w, d] of [[6, 5], [8, 6], [14, 12], [10, 20]]) {
  test(`every setup seats people in a ${w} x ${d} m room, with nothing in the way`, async ({ page }) => {
    await setRoom(page, w, d);
    for (const door of ['front', 'back', 'left', 'right']) {
      await page.selectOption('#door', door);
      for (const name of SETUPS) {
        await setup(page, name);
        expect(await seats(page), `${name}, door on ${door}`).toBeGreaterThan(0);
        await expect(page.locator('#issues'), `${name}, door on ${door}`).toContainText('Everything fits');
      }
    }
  });
}

test('a setup says so when the room cannot hold every guest', async ({ page }) => {
  await setRoom(page, 6, 5);
  await setField(page, '#guests', 40);
  await setup(page, 'Banquet');
  await expect(page.locator('#presetMsg')).toContainText('not all 40 guests');
});

test('a setup says so when the room is too small for any seats', async ({ page }) => {
  await setRoom(page, 3, 3);
  await setup(page, 'Banquet');
  await expect(page.locator('#presetMsg')).toContainText('too small');
});

test('an empty room is described as empty', async ({ page }) => {
  await page.click('#clear');
  await expect(page.locator('#issues')).toContainText('The room is empty');
});

test('undoing an item keeps the camera where it was', async ({ page }) => {
  const canvas = await page.locator('#view canvas').boundingBox();
  const [x, y] = [canvas.x + 40, canvas.y + canvas.height - 60];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 160, y - 40, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const before = await page.locator('#view').screenshot();
  await add(page, 'plant');
  await page.click('#undo');
  await page.waitForTimeout(300);
  expect((await page.locator('#view').screenshot()).equals(before)).toBe(true);
});

test('holding an arrow key is one undo step', async ({ page }) => {
  await page.click('#clear');
  await add(page, 'plant');
  const start = (await layout(page)).items[0].x;
  for (let k = 0; k < 20; k++) await page.keyboard.press('ArrowRight');
  expect((await layout(page)).items[0].x).toBeCloseTo(start + 2, 2);
  await page.click('#undo');
  expect((await layout(page)).items[0].x).toBeCloseTo(start, 2);
});

test('any layout name can be saved and opened again', async ({ page }) => {
  for (const name of ['Spring "gala" <b>', '__proto__', 'constructor']) {
    await setField(page, '#name', name);
    await page.click('#save');
    await expect(page.locator('#saved option', { hasText: name })).toHaveCount(1);
    await page.selectOption('#saved', { label: name });
    await expect(page.locator('#status')).toContainText('Opened');
  }
});

test('a wrong layout code is refused and changes nothing', async ({ page }) => {
  await add(page, 'plant');
  const before = await layout(page);
  for (const code of ['', 'hello', '{}', '[]', 'null']) {
    await page.fill('#code', code);
    await page.click('#loadCode');
    await expect(page.locator('#status')).toContainText('not a layout code');
  }
  expect(await layout(page)).toEqual(before);
});

test('switching to feet and back does not change the room', async ({ page }) => {
  await page.selectOption('#unit', 'ft');
  await page.focus('#rw');
  await page.press('#rw', 'Tab');
  await page.selectOption('#unit', 'm');
  expect((await layout(page)).room).toMatchObject({ w: 14, d: 12 });
});
