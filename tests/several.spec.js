const { test, expect } = require('@playwright/test');
const { openPlanner, layout, setRoom, add } = require('./helpers');

/** Where a spot on the floor is on screen in plan view. Matches size() in web/index.html. */
async function onScreen(page, x, z) {
  const box = await page.locator('#view').boundingBox();
  const { w, d } = (await layout(page)).room;
  const half = Math.max((d + 2.4) / 2, (w + 3.4) / 2 / (box.width / box.height));
  const scale = box.height / 2 / half;
  return [box.x + box.width / 2 + x * scale, box.y + box.height / 2 + z * scale];
}

async function clickItem(page, item, options) {
  const [x, y] = await onScreen(page, item.x, item.z);
  if (options?.shift) await page.keyboard.down('Shift');
  await page.mouse.click(x, y);
  if (options?.shift) await page.keyboard.up('Shift');
}

async function drag(page, from, to) {
  await page.mouse.move(...(await onScreen(page, from.x, from.z)));
  await page.mouse.down();
  await page.mouse.move(...(await onScreen(page, to.x, to.z)), { steps: 8 });
  await page.mouse.up();
}

const items = async (page) => (await layout(page)).items;
const spread = (a, b) => [b.x - a.x, b.z - a.z];
const expectClose = (got, want) => got.forEach((v, k) => expect(v).toBeCloseTo(want[k], 1));

test.beforeEach(async ({ page }) => {
  await openPlanner(page);
  await setRoom(page, 14, 12);
  await page.click('#clear');
  for (const type of ['high', 'plant', 'speaker']) await add(page, type);
  // Spread them out, so each one is easy to click.
  const layoutCode = await layout(page);
  [[-2, 0], [0, 0], [2, 1]].forEach(([x, z], k) => Object.assign(layoutCode.items[k], { x, z }));
  await page.fill('#code', JSON.stringify(layoutCode));
  await page.click('#loadCode');
  await page.click('[data-view=plan]');
});
test.afterEach(({ page }) => expect(page.errors).toEqual([]));

test('Shift-click selects several, and dragging one moves them together', async ({ page }) => {
  const [a, b, c] = await items(page);
  await clickItem(page, a);
  await clickItem(page, b, { shift: true });
  await expect(page.locator('#selName')).toHaveText('2 items selected');
  await drag(page, a, { x: a.x + 1, z: a.z + 2 });
  const [a2, b2, c2] = await items(page);
  expectClose(spread(a, a2), [1, 2]);
  expectClose(spread(b, b2), [1, 2]);
  expect(c2).toEqual(c);
  await page.click('#undo');
  expect(await items(page)).toEqual([a, b, c]);
});

test('the Select several button works without a keyboard', async ({ page }) => {
  const [a, b, c] = await items(page);
  await page.click('#multi');
  for (const i of [a, b, c]) await clickItem(page, i);
  await expect(page.locator('#selName')).toHaveText('3 items selected');
  await clickItem(page, b);
  await expect(page.locator('#selName')).toHaveText('2 items selected');
});

test('with Select several on, dragging a selected item moves the group', async ({ page }) => {
  const [a, b] = await items(page);
  await page.click('#multi');
  await clickItem(page, a);
  await clickItem(page, b);
  await drag(page, b, { x: b.x + 1, z: b.z - 1 });
  const [a2, b2] = await items(page);
  expectClose(spread(a, a2), [1, -1]);
  expectClose(spread(b, b2), [1, -1]);
  await expect(page.locator('#selName')).toHaveText('2 items selected');
});

test('a group stops at the wall and keeps its shape', async ({ page }) => {
  const [a, b, c] = await items(page);
  await page.keyboard.press('Control+a');
  await drag(page, b, { x: 6.9, z: 0 });
  const [a2, b2, c2] = await items(page);
  expectClose(spread(a2, b2), spread(a, b));
  expectClose(spread(a2, c2), spread(a, c));
  expect(c2.x).toBeCloseTo(7 - 0.225, 2);
  await expect(page.locator('#issues')).not.toContainText('does not fit');
});

test('a group turns around its own centre and comes back after a full turn', async ({ page }) => {
  const before = await items(page);
  await page.keyboard.press('Control+a');
  for (let k = 0; k < 6; k++) await page.click('#rotL');
  const quarter = await items(page);
  const [dx, dz] = spread(before[0], before[2]);
  expectClose(spread(quarter[0], quarter[2]), [dz, -dx]);
  for (let k = 0; k < 18; k++) await page.click('#rotL');
  (await items(page)).forEach((i, k) => expectClose([i.x, i.z], [before[k].x, before[k].z]));
});

test('a group can be duplicated, recoloured and deleted', async ({ page }) => {
  const before = await items(page);
  await page.keyboard.press('Control+a');
  await page.click('#dup');
  const both = await items(page);
  expect(both).toHaveLength(6);
  expectClose(spread(both[3], both[5]), spread(before[0], before[2]));
  await expect(page.locator('#issues')).toContainText('Everything fits');
  await expect(page.locator('#selName')).toHaveText('3 items selected');
  await page.click('#sw [aria-label=Teal]');
  expect((await items(page)).map((i) => i.c)).toEqual([0, 0, 0, 3, 0, 0]);
  await page.keyboard.press('Delete');
  expect(await items(page)).toEqual(before);
});

test('clicking one item of a group selects just that one', async ({ page }) => {
  const [a] = await items(page);
  await page.keyboard.press('Control+a');
  await clickItem(page, a);
  await expect(page.locator('#selName')).toHaveText('Standing table');
});

test('undoing a delete does not leave a missing item selected', async ({ page }) => {
  await page.keyboard.press('Control+a');
  await page.click('#dup');
  await page.click('#undo');
  await expect(page.locator('#sel')).toBeHidden();
});

test('quick clicks are not missed when the screen is slow to redraw', async ({ page }) => {
  const [a, b] = await items(page);
  await page.click('#multi');
  const points = [await onScreen(page, a.x, a.z), await onScreen(page, b.x, b.z)];
  // Both clicks happen in one go, with no redraw in between.
  await page.evaluate((spots) => {
    const canvas = document.querySelector('#view canvas');
    for (const [clientX, clientY] of spots) {
      for (const type of ['pointerdown', 'pointerup']) {
        canvas.dispatchEvent(new PointerEvent(type, { clientX, clientY, pointerId: 1, isPrimary: true, bubbles: true }));
      }
    }
  }, points);
  await expect(page.locator('#selName')).toHaveText('2 items selected');
});
