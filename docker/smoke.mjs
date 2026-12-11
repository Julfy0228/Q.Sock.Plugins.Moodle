import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({headless: true});
try {
  const context = await browser.newContext({ignoreHTTPSErrors: true});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:18091/login/index.php');
  await page.locator('#username').fill('student');
  await page.locator('#password').fill('Moodle-Test-Only!42');
  await page.locator('#loginbtn').click();
  await page.goto('http://localhost:18091/course/index.php');
  await page.getByRole('link', {name:'Курс Q.Sock', exact:true}).first().click();
  await page.getByRole('link', {name:/Семинар Q.Sock/}).first().click();
  await page.getByRole('button',{name:/open.*room|открыть.*комнат/i}).click();
  await page.waitForURL(/https:\/\/localhost:17246\/chats\?id=/,{timeout:60000});
  const response = await context.request.get('https://localhost:17246/api/modules');
  assert.equal(response.status(),200);
  const modules = await response.json();
  assert.ok(modules.some(m => m.id === 'moodle' && m.schemaVersion === 1));
  assert.equal((await context.request.get('https://localhost:17246/api/modules/moodle/resources/logo.svg')).status(),200);
  await page.screenshot({path:'artifacts/moodle-test/room.png',fullPage:true});
  assert.deepEqual(errors,[]);
  console.log('Moodle browser launch, module catalog and embedded resource passed');
} finally { await browser.close(); }
