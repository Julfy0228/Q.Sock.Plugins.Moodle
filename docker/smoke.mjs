import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({headless: true});
let page;
try {
  const context = await browser.newContext({ignoreHTTPSErrors: true});
  page = await context.newPage();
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
  // Browser cookies are scoped to /api/auth/web. The actual web client
  // exchanges the session for a JWT and sends Bearer authorization.
  // Use that same module so concurrent refreshes share its refreshTask.
  const result = await page.evaluate(async () => {
    const { api, token } = await import('/js/chat/chat-api.js');
    const modules = await api('modules');
    const response = await fetch('/api/modules/moodle/resources/logo.svg', {
      headers: { Authorization: 'Bearer ' + await token() }
    });
    return { modules, resourceStatus: response.status, resourceType: response.headers.get('content-type') };
  });
  assert.ok(result.modules.some(m => m.id === 'moodle' && m.schemaVersion === 1), 'Moodle manifest missing');
  assert.equal(result.resourceStatus, 200, 'Embedded logo request failed');
  assert.match(result.resourceType ?? '', /image\/svg\+xml/);
  assert.match(page.url(), /\/chats\?id=/, 'Browser must remain authenticated in the room');
  await page.screenshot({path:'artifacts/moodle-test/room.png',fullPage:true});
  assert.deepEqual(errors,[]);
  console.log('Moodle browser launch, module catalog and embedded resource passed');
 } catch (error) {
  if (page) {
    console.error('Browser URL:', page.url().split('?')[0]);
    await page.screenshot({path:'artifacts/moodle-test/room.png',fullPage:true}).catch(() => {});
  }
  throw error;
} finally { await browser.close(); }
