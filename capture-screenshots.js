const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const OUT_DIR = path.join(__dirname, 'preview-shots');

// Pages to capture: { name: 'filename-prefix', url: '/page.html', hasMobile: true, hasDark: true }
const PAGES = [
  { name: 'beranda', url: '/index.html', hasMobile: true, hasDark: true },
  { name: 'alat', url: '/index.html', hasMobile: true, hasDark: true }, // maybe same as beranda or tools section
  { name: 'amfind', url: '/amfind.html', hasMobile: true, hasDark: true },
  { name: 'amprem', url: '/amprem.html', hasMobile: true, hasDark: true },
  { name: 'chat', url: '/chat.html', hasMobile: true, hasDark: true },
  { name: 'downloader', url: '/downloader.html', hasMobile: true, hasDark: true },
  { name: 'editor', url: '/editor.html', hasMobile: true, hasDark: true },
  { name: 'games', url: '/games.html', hasMobile: true, hasDark: true },
  { name: 'reactch', url: '/reactch.html', hasMobile: true, hasDark: true },
  { name: 'tempmail', url: '/tempmail.html', hasMobile: true, hasDark: true },
  { name: 'sosial', url: '/index.html', hasMobile: true, hasDark: true }, // maybe section
  { name: 'pengaturan', url: '/index.html', hasMobile: true, hasDark: true },
  { name: 'profil', url: '/index.html', hasMobile: true, hasDark: true },
  { name: 'menu', url: '/index.html', hasMobile: true, hasDark: true },
];

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function setTheme(page, isLight) {
  // light-mode class on body means light theme
  await page.evaluate((light) => {
    if (light) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, isLight);
  // Wait for CSS transition
  await sleep(300);
}

async function capture(page, pageConfig, viewport, themeSuffix) {
  const { name, url } = pageConfig;
  await page.setViewportSize(viewport);
  await page.goto(BASE_URL + url, { waitUntil: 'networkidle', timeout: 30000 });
  await sleep(1000);
  
  const filename = `${name}${themeSuffix}-${viewport.width}.png`;
  const filepath = path.join(OUT_DIR, filename);
  
  await page.screenshot({ path: filepath, fullPage: true });
  console.log(`Saved: ${filename}`);
  return filepath;
}

async function main() {
  // Ensure output directory exists
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  for (const pageConfig of PAGES) {
    // Desktop light
    await setTheme(page, true);
    await capture(page, pageConfig, DESKTOP, '');
    
    // Desktop dark
    if (pageConfig.hasDark) {
      await setTheme(page, false);
      await capture(page, pageConfig, DESKTOP, '-gelap');
    }

    // Mobile light
    if (pageConfig.hasMobile) {
      await setTheme(page, true);
      await capture(page, pageConfig, MOBILE, '');
      
      // Mobile dark
      if (pageConfig.hasDark) {
        await setTheme(page, false);
        await capture(page, pageConfig, MOBILE, '-gelap');
      }
    }
  }

  await browser.close();
  console.log('All screenshots captured!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});