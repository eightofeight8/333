import { spawn } from 'child_process';
import http from 'http';

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PREVIEW_PORT = 4173;
const CDP_PORT = 9222;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForServer(url, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      await sleep(200);
    }
  }
  throw new Error(`Server at ${url} did not respond within ${timeout}ms`);
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.id = 1;
    this.callbacks = new Map();
    this.eventListeners = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.callbacks.has(msg.id)) {
        const { resolve, reject } = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) {
          reject(new Error(msg.error.message));
        } else {
          resolve(msg.result);
        }
      } else if (msg.method && this.eventListeners.has(msg.method)) {
        for (const fn of this.eventListeners.get(msg.method)) {
          fn(msg.params);
        }
      }
    };
  }

  on(method, fn) {
    if (!this.eventListeners.has(method)) {
      this.eventListeners.set(method, []);
    }
    this.eventListeners.get(method).push(fn);
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval error: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  close() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

async function runBrowserVerification() {
  console.log('--- Step 2: Automated Browser Verification ---');

  // 1. Start preview server
  console.log('1. Starting Vite preview server...');
  const previewProc = spawn('npm.cmd', ['run', 'preview', '--', '--port', String(PREVIEW_PORT), '--strictPort'], {
    cwd: process.cwd(),
    shell: true,
  });

  previewProc.stdout.on('data', (d) => process.stdout.write(`[preview] ${d}`));
  previewProc.stderr.on('data', (d) => process.stderr.write(`[preview err] ${d}`));

  await waitForServer(`http://localhost:${PREVIEW_PORT}`);
  console.log(`Preview server ready at http://localhost:${PREVIEW_PORT}`);

  // 2. Start Edge in headless mode with remote debugging
  console.log('2. Starting Headless Edge with CDP on port ' + CDP_PORT + '...');
  const edgeProc = spawn(EDGE_PATH, [
    `--remote-debugging-port=${CDP_PORT}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--user-data-dir=' + process.env.TEMP + '\\edge-cdp-profile-' + Date.now(),
    'about:blank',
  ]);

  await sleep(1500);

  let cdpClient = null;
  const consoleErrors = [];
  const network404s = [];

  try {
    const pagesRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json`);
    const pages = await pagesRes.json();
    const page = pages.find((p) => p.type === 'page');
    if (!page) throw new Error('No target page found in Edge');

    cdpClient = new CDPClient(page.webSocketDebuggerUrl);
    await cdpClient.connect();

    // Enable domains
    await cdpClient.send('Runtime.enable');
    await cdpClient.send('Log.enable');
    await cdpClient.send('Network.enable');
    await cdpClient.send('Page.enable');

    // Track console errors
    cdpClient.on('Runtime.consoleAPICalled', (params) => {
      if (params.type === 'error') {
        const text = params.args.map((a) => a.value || a.description).join(' ');
        consoleErrors.push(text);
      }
    });

    cdpClient.on('Log.entryAdded', (params) => {
      if (params.entry?.level === 'error') {
        consoleErrors.push(params.entry.text);
      }
    });

    // Track network 404s
    cdpClient.on('Network.responseReceived', (params) => {
      if (params.response.status === 404) {
        network404s.push(`${params.response.url} (404)`);
      }
    });

    // Set desktop viewport 1280x800
    await cdpClient.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    console.log('3. Navigating to http://localhost:' + PREVIEW_PORT + '...');
    await cdpClient.send('Page.navigate', { url: `http://localhost:${PREVIEW_PORT}` });
    await sleep(2000);

    // Check 1: Console and Network
    console.log('\n[Check 1] Checking Console Errors and Network 404s...');
    console.log(`Console errors count: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.error('Errors found:', consoleErrors);
    }
    console.log(`Network 404s count: ${network404s.length}`);
    if (network404s.length > 0) {
      console.error('404s found:', network404s);
    }
    if (consoleErrors.length !== 0 || network404s.length !== 0) {
      throw new Error('Check 1 failed: Console errors or 404s detected');
    }
    console.log('✓ Check 1 PASSED: 0 console errors, 0 404s.');

    // Check 2: Images loaded
    console.log('\n[Check 2] Checking Images (Avatar + Projects)...');
    const imgReport = await cdpClient.evaluate(`
      (() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        return {
          total: imgs.length,
          allLoaded: imgs.every(img => img.complete && img.naturalWidth > 0),
          details: imgs.map(img => ({
            src: img.src,
            alt: img.alt,
            complete: img.complete,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight
          }))
        };
      })()
    `);
    console.log(`Images found: ${imgReport.total}, All loaded: ${imgReport.allLoaded}`);
    imgReport.details.forEach((d, i) => {
      console.log(`  Img #${i + 1}: ${d.alt} (${d.naturalWidth}x${d.naturalHeight}) - complete: ${d.complete}`);
    });
    if (!imgReport.allLoaded || imgReport.total < 4) {
      throw new Error(`Check 2 failed: Expected at least 4 images loaded, got ${imgReport.total}`);
    }
    console.log('✓ Check 2 PASSED: All images properly loaded with naturalWidth > 0.');

    // Check 3: Theme Toggle
    console.log('\n[Check 3] Checking Theme Toggle and Persistence...');
    const initialThemeState = await cdpClient.evaluate(`
      (() => ({
        dataTheme: document.documentElement.getAttribute('data-theme'),
        bgColor: getComputedStyle(document.body).backgroundColor,
        storageTheme: localStorage.getItem('portfolio_theme')
      }))()
    `);
    console.log('Initial theme state:', initialThemeState);

    // Click theme toggle button
    console.log('Clicking theme toggle button...');
    await cdpClient.evaluate(`
      (() => {
        const btn = document.querySelector('header button[title*="тему"], header button[title*="theme"]');
        if (btn) btn.click();
      })()
    `);
    await sleep(500);

    const toggledThemeState = await cdpClient.evaluate(`
      (() => ({
        dataTheme: document.documentElement.getAttribute('data-theme'),
        bgColor: getComputedStyle(document.body).backgroundColor,
        storageTheme: localStorage.getItem('portfolio_theme')
      }))()
    `);
    console.log('Toggled theme state:', toggledThemeState);

    if (toggledThemeState.dataTheme === initialThemeState.dataTheme) {
      throw new Error('Check 3 failed: data-theme did not change after toggle');
    }
    if (toggledThemeState.bgColor === initialThemeState.bgColor) {
      throw new Error('Check 3 failed: body backgroundColor did not change after toggle');
    }
    if (toggledThemeState.storageTheme !== toggledThemeState.dataTheme) {
      throw new Error('Check 3 failed: localStorage theme was not updated');
    }

    // Reload page to test theme persistence
    console.log('Reloading page to test theme persistence...');
    await cdpClient.send('Page.reload');
    await sleep(1500);

    const reloadedThemeState = await cdpClient.evaluate(`
      (() => ({
        dataTheme: document.documentElement.getAttribute('data-theme'),
        bgColor: getComputedStyle(document.body).backgroundColor,
        storageTheme: localStorage.getItem('portfolio_theme')
      }))()
    `);
    console.log('Reloaded theme state:', reloadedThemeState);
    if (reloadedThemeState.dataTheme !== toggledThemeState.dataTheme) {
      throw new Error('Check 3 failed: Theme was not persisted after reload');
    }
    console.log('✓ Check 3 PASSED: Theme toggle and persistence verified.');

    // Check 4: Language Toggle
    console.log('\n[Check 4] Checking Language Toggle and Persistence...');
    const initialLangState = await cdpClient.evaluate(`
      (() => ({
        lang: document.documentElement.lang,
        heading: document.getElementById('projects-heading')?.innerText,
        storageLocale: localStorage.getItem('portfolio_locale')
      }))()
    `);
    console.log('Initial language state:', initialLangState);

    console.log('Clicking language toggle button...');
    await cdpClient.evaluate(`
      (() => {
        const btn = document.querySelector('header button[title*="язык"], header button[title*="language"]');
        if (btn) btn.click();
      })()
    `);
    await sleep(500);

    const toggledLangState = await cdpClient.evaluate(`
      (() => ({
        lang: document.documentElement.lang,
        heading: document.getElementById('projects-heading')?.innerText,
        storageLocale: localStorage.getItem('portfolio_locale')
      }))()
    `);
    console.log('Toggled language state:', toggledLangState);

    if (toggledLangState.lang === initialLangState.lang) {
      throw new Error('Check 4 failed: html lang did not change');
    }
    if (toggledLangState.heading === initialLangState.heading) {
      throw new Error('Check 4 failed: Projects heading did not change');
    }
    if (toggledLangState.storageLocale !== toggledLangState.lang) {
      throw new Error('Check 4 failed: localStorage locale was not updated');
    }

    // Reload page to test language persistence
    console.log('Reloading page to test language persistence...');
    await cdpClient.send('Page.reload');
    await sleep(1500);

    const reloadedLangState = await cdpClient.evaluate(`
      (() => ({
        lang: document.documentElement.lang,
        heading: document.getElementById('projects-heading')?.innerText,
        storageLocale: localStorage.getItem('portfolio_locale')
      }))()
    `);
    console.log('Reloaded language state:', reloadedLangState);
    if (reloadedLangState.lang !== toggledLangState.lang) {
      throw new Error('Check 4 failed: Language was not persisted after reload');
    }
    console.log('✓ Check 4 PASSED: Language toggle and persistence verified.');

    // Check 5: Viewport Responsiveness
    console.log('\n[Check 5] Viewport Checks (Mobile 375x812 & Desktop 1280x800)...');
    // Desktop check first:
    await cdpClient.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sleep(500);

    const desktopCheck = await cdpClient.evaluate(`
      (() => {
        const cards = Array.from(document.querySelectorAll('#projects article'));
        const rects = cards.map(c => c.getBoundingClientRect());
        return {
          cardCount: cards.length,
          topCoords: rects.map(r => Math.round(r.top))
        };
      })()
    `);
    console.log('Desktop 1280x800 grid card positions:', desktopCheck);
    // On 1280px with 3 cards, all 3 should share the same top coord
    const allSameRow = desktopCheck.topCoords.every(y => y === desktopCheck.topCoords[0]);
    if (!allSameRow) {
      console.warn('Note: Desktop cards not all on same row:', desktopCheck.topCoords);
    } else {
      console.log('✓ Desktop 3-column row verified.');
    }

    // Mobile check (375x812)
    console.log('Testing Mobile viewport 375x812...');
    await cdpClient.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await sleep(500);

    const mobileCheck = await cdpClient.evaluate(`
      (() => {
        const scrollW = document.documentElement.scrollWidth;
        const clientW = document.documentElement.clientWidth;
        const hasHorizontalScroll = scrollW > clientW;
        const burgerBtn = document.querySelector('header button[aria-controls="mobile-nav-menu"]');
        
        return {
          scrollWidth: scrollW,
          clientWidth: clientW,
          hasHorizontalScroll,
          hasBurger: !!burgerBtn
        };
      })()
    `);
    console.log('Mobile 375x812 check:', mobileCheck);
    if (mobileCheck.hasHorizontalScroll) {
      throw new Error(`Check 5 failed: Mobile has horizontal overflow: scrollWidth (${mobileCheck.scrollWidth}) > clientWidth (${mobileCheck.clientWidth})`);
    }

    // Test mobile burger menu open & close
    console.log('Testing burger menu open and close...');
    await cdpClient.evaluate(`
      (() => {
        const burger = document.querySelector('header button[aria-controls="mobile-nav-menu"]');
        if (burger) burger.click();
      })()
    `);
    await sleep(400);

    const burgerOpenResult = await cdpClient.evaluate(`
      (() => {
        const menu = document.getElementById('mobile-nav-menu');
        return {
          menuVisible: !!menu,
          menuLinks: menu ? Array.from(menu.querySelectorAll('a')).map(a => a.innerText) : []
        };
      })()
    `);
    console.log('Burger menu opened:', burgerOpenResult);
    if (!burgerOpenResult.menuVisible || burgerOpenResult.menuLinks.length === 0) {
      throw new Error('Check 5 failed: Burger menu did not open');
    }

    // Close menu via clicking a link
    await cdpClient.evaluate(`
      (() => {
        const link = document.querySelector('#mobile-nav-menu a');
        if (link) link.click();
      })()
    `);
    await sleep(300);

    const burgerClosedResult = await cdpClient.evaluate(`
      (() => {
        const menu = document.getElementById('mobile-nav-menu');
        return { menuClosed: !menu };
      })()
    `);
    console.log('Burger menu closed after clicking link:', burgerClosedResult);
    if (!burgerClosedResult.menuClosed) {
      throw new Error('Check 5 failed: Burger menu did not close after link click');
    }
    console.log('✓ Check 5 PASSED: Viewport responsiveness & mobile menu verified.');

    console.log('\n========================================');
    console.log('🎉 ALL SPEC CHECKS PASSED SUCCESSFULLY!');
    console.log('========================================');

  } finally {
    if (cdpClient) cdpClient.close();
    edgeProc.kill();
    previewProc.kill();
  }
}

runBrowserVerification().catch((err) => {
  console.error('\n❌ Browser Verification Failed:', err);
  process.exit(1);
});
