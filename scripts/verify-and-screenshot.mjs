import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const distDir = path.resolve('dist-web');
const outDir = path.resolve('screenshots');
fs.mkdirSync(outDir, { recursive: true });

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

async function checkNoHorizontalOverflow(page, label) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  });
  assert.equal(overflow, false, `[${label}] Horizontal overflow detected!`);
}

async function main() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const errors = [];

  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();

    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 60000 });
    await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
    await page.getByText('Drink Water').first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(400);

    // 1. Initial Today Screen (starter habits with active streak, pending, and missed-day reset)
    await checkNoHorizontalOverflow(page, 'today-initial');
    await page.screenshot({
      path: path.join(outDir, '01-today-screen.png'),
      fullPage: false,
    });

    // Verify seeded streaks render as expected
    const initialBody = await page.textContent('body');
    assert.match(initialBody, /Streak: 5 days/);
    assert.match(initialBody, /Streak: 3 days/);
    assert.match(initialBody, /Streak: 0 days/);

    // 2. Weekly View tab (7-day matrix)
    await page.getByRole('tab', { name: /Weekly/i }).click();
    await page.getByText('Weekly View').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(400);
    await checkNoHorizontalOverflow(page, 'weekly-view');
    await page.screenshot({
      path: path.join(outDir, '02-weekly-view.png'),
      fullPage: false,
    });

    // Return to Today tab
    await page.getByRole('tab', { name: /Today/i }).click();
    await page.getByText('Daily Habits').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(300);

    // 3. Input validation: empty name AND duplicate name
    await page.getByRole('button', { name: 'Add habit' }).click();
    await page.getByText('Add New Habit').first().waitFor({ timeout: 5000 });

    // Submit empty name
    await page.getByRole('button', { name: 'Create Habit', exact: true }).click();
    await page.getByText('Please enter a habit name.').first().waitFor({ timeout: 5000 });

    // Submit case/space-insensitive duplicate
    const nameInput = page.getByRole('textbox', { name: 'Habit name', exact: true });
    await nameInput.fill('  drink   WATER ');
    await page.getByRole('button', { name: 'Create Habit', exact: true }).click();
    await page.getByText('A habit with this name already exists.').first().waitFor({ timeout: 5000 });
    await page.waitForTimeout(250);
    await page.screenshot({
      path: path.join(outDir, '03-add-habit-validation.png'),
      fullPage: false,
    });

    // 4. Create valid habit + mark done + reload page to verify persistence
    await nameInput.fill('Evening Run');
    await page.getByRole('textbox', { name: 'Daily target', exact: true }).fill('5');
    await page.getByRole('textbox', { name: 'Unit', exact: true }).fill('km');
    await page.getByRole('radio', { name: 'Rose colour', exact: true }).click();
    await page.getByRole('button', { name: 'Create Habit', exact: true }).click();
    await page.getByText('Evening Run').first().waitFor({ timeout: 5000 });

    // Mark Evening Run and Morning Walk done for today
    await page.getByRole('button', { name: 'Complete Evening Run today', exact: true }).click();
    await page.getByRole('button', { name: 'Complete Morning Walk today', exact: true }).click();
    await page.waitForTimeout(400);

    // Verify persistence across full app reload (closing & reopening)
    await page.reload({ waitUntil: 'networkidle', timeout: 60000 });
    await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
    await page.getByText('Evening Run').first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(400);
    const afterReloadBody = await page.textContent('body');
    assert.match(afterReloadBody, /Evening Run/, 'New habit did not persist after reload');
    assert.match(afterReloadBody, /Streak: 5 days/, 'Drink Water streak lost after reload');
    assert.match(afterReloadBody, /Streak: 4 days/, 'Morning Walk streak did not persist after reload');

    await checkNoHorizontalOverflow(page, 'today-after-reload');
    await page.screenshot({
      path: path.join(outDir, '04-persisted-after-reload.png'),
      fullPage: false,
    });

    // 5. Delete confirmation modal (Cancel keeps habit, Confirm removes & persists)
    await page.getByRole('button', { name: 'Delete Read Book', exact: true }).click();
    await page.getByText('Delete Habit?').first().waitFor({ timeout: 5000 });
    await page.waitForTimeout(250);
    await page.screenshot({
      path: path.join(outDir, '05-delete-confirmation.png'),
      fullPage: false,
    });

    // Cancel keeps habit
    await page.getByRole('button', { name: 'Cancel delete', exact: true }).click();
    await page.waitForTimeout(250);
    assert.equal(await page.getByText('Read Book').first().isVisible(), true, 'Cancel deleted habit!');

    // Confirm delete removes habit permanently
    await page.getByRole('button', { name: 'Delete Read Book', exact: true }).click();
    await page.getByText('Delete Habit?').first().waitFor({ timeout: 5000 });
    await page.getByRole('button', { name: 'Confirm delete', exact: true }).click();
    await page.waitForTimeout(400);
    await page.reload({ waitUntil: 'networkidle', timeout: 60000 });
    await page.getByText('Evening Run').first().waitFor({ timeout: 15000 });
    const afterDeleteCount = await page.getByText('Read Book').count();
    assert.equal(afterDeleteCount, 0, 'Deleted habit reappeared after reload!');

    // 6. Missed-day streak reset live check on Weekly tab
    await page.getByRole('tab', { name: /Weekly/i }).click();
    await page.getByText('Weekly View').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(300);

    // Uncheck yesterday & today for Morning Walk -> streak must reset to 0 days
    const morningWalkBoxes = page.locator('[aria-label^="Weekly Morning Walk "]');
    const boxCount = await morningWalkBoxes.count();
    assert.equal(boxCount, 7, 'Expected 7 day checkboxes for Morning Walk');
    // Uncheck yesterday (index 5) and today (index 6)
    await morningWalkBoxes.nth(5).click();
    await morningWalkBoxes.nth(6).click();
    await page.waitForTimeout(350);

    // Check Weekly View after missed day resets Morning Walk streak to 0 days
    const weeklyAfterMiss = await page.textContent('body');
    assert.match(weeklyAfterMiss, /0 days/, 'Missed day did not reset Morning Walk streak to 0 days');
    await checkNoHorizontalOverflow(page, 'weekly-after-missed-day');
    await page.screenshot({
      path: path.join(outDir, '06-missed-day-reset.png'),
      fullPage: false,
    });

    await context.close();
  } finally {
    await browser.close();
    server.close();
  }

  if (errors.length > 0) {
    throw new Error(`Browser errors detected:\n${errors.join('\n')}`);
  }

  console.log('All 6 screenshots captured and every persistence/streak/validation/delete check passed!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
