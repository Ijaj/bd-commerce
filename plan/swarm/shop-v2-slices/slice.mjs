// Cuts shop-v2/*.dc.html into small parts for agents: page <main> + extras after the footer + logic script.
// Run: node plan/swarm/shop-v2-slices/slice.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const src = 'shop-v2', out = 'plan/swarm/shop-v2-slices';
const pages = { Home: 'Main', HomeBn: 'Home-390-bn', Product: 'Product-1280-light', ProductBn: 'Product-390-bn', Listing: 'Listing-1280', Cart: 'Cart-1280', CartDrawer: 'CartDrawer-1280', Checkout: 'Checkout-1280', Success: 'Success-1280', Tracking: 'Tracking-1280', Account: 'Account-1280', Orders: 'Orders-1280', OrderDetail: 'OrderDetail-1280', Auth: 'Auth-1280', Offers: 'Offers-1280', Page: 'Page-1280', States: 'States-1280' };
const strip = (s) => s.replace(/<svg width="0" height="0"[\s\S]*?<\/svg>/, '<!-- glyph symbols: see shell.html -->');
for (const [name, file] of Object.entries(pages)) {
  const h = readFileSync(`${src}/${file}.dc.html`, 'utf8');
  const main = h.slice(h.indexOf('<main'), h.indexOf('</main>') + 7);
  const fEnd = h.indexOf('</footer>');
  const sIdx = h.indexOf('<script type="text/x-dc"');
  const extra = fEnd > 0 ? h.slice(fEnd + 9, sIdx).replace(/<\/x-dc>[\s\S]*$/, '') : '';
  const shellBits = (x) => x
    .replace(/<nav class="bdc-bnav[\s\S]*?<\/nav>/, '<!-- bottom nav: shell -->')
    .replace(/<div class="bdc-overlay \{\{drawerCls\}\}"[\s\S]*?<\/aside>/, '<!-- menu drawer: shell -->')
    .replace(/<div class="bdc-toasts"[\s\S]*$/, '<!-- toasts: shell -->');
  // pre-main markup that is not the shared shell (e.g. drawers opened on this page)
  writeFileSync(`${out}/${name}.html`, `<!-- from shop-v2/${file}.dc.html -->\n${strip(main)}\n<!-- after footer -->\n${shellBits(extra)}\n`);
}
const m = readFileSync(`${src}/Main.dc.html`, 'utf8');
const start = m.indexOf('<div class="bdc-root"');
writeFileSync(`${out}/shell.html`, `<!-- from shop-v2/Main.dc.html: everything except <main> and the logic script -->\n${m.slice(start, m.indexOf('<main'))}\n<!-- MAIN HERE -->\n${m.slice(m.indexOf('</main>') + 7, m.indexOf('<script type="text/x-dc"'))}`);
const c = readFileSync(`${src}/Components-light.dc.html`, 'utf8');
writeFileSync(`${out}/components.html`, c.slice(c.indexOf('<div class="bdc-root"'), c.indexOf('<script type="text/x-dc"')));
