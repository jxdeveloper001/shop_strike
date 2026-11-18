// Guest system verification — part A (desktop 1440).
// Fresh profile: guest id creation, add to cart/wishlist, reload
// persistence, guest profile, Google-only login, guest checkout
// (local fallback order), orders tab.
import fs from "fs";

const OUT = "/home/hatch/workspace/shop-strike/preview";
const BASE = "http://localhost:3100";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect() {
  const list = await (await fetch("http://127.0.0.1:9222/json/list")).json();
  const page = list.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) {
      pending.get(d.id)(d);
      pending.delete(d.id);
    } else if (d.method) {
      events.push(d);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const mid = ++id;
      pending.set(mid, (d) =>
        d.error ? reject(new Error(d.error.message)) : resolve(d.result),
      );
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
  return { ws, send, events };
}

async function evalJs(send, expr) {
  const r = await send("Runtime.evaluate", {
    expression: expr,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500));
  return r.result.value;
}

async function shot(send, name) {
  const r = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${OUT}/${name}`, Buffer.from(r.data, "base64"));
  console.log("saved", name);
}

async function nav(send, events, url) {
  events.length = 0;
  await send("Page.navigate", { url });
  for (let i = 0; i < 30; i++) {
    if (events.some((e) => e.method === "Page.loadEventFired")) break;
    await sleep(500);
  }
  await sleep(2500);
}

const clickByText = (text) => `(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim().includes(${JSON.stringify(text)}));
  if (!b) return 'BUTTON NOT FOUND: ${text}';
  b.click(); return 'clicked';
})()`;

async function main() {
  const { ws, send, events } = await connect();
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
  });

  // Fresh guest
  await nav(send, events, `${BASE}/shop`);
  console.log("clear:", await evalJs(send, "localStorage.clear(); 'cleared'"));
  await nav(send, events, `${BASE}/shop`);
  console.log("guestId:", await evalJs(send, "localStorage.getItem('shop-strike-guest-id')"));
  console.log("cart before:", await evalJs(send, "localStorage.getItem('shop-strike-cart')"));
  console.log("wishlist before:", await evalJs(send, "localStorage.getItem('shop-strike-wishlist')"));

  // Add to cart from a product card
  console.log("add-to-cart click:", await evalJs(send, clickByText("Add to Cart")));
  await sleep(1200);
  console.log("cart after 1 add:", await evalJs(send, "localStorage.getItem('shop-strike-cart')"));

  // Product page: wishlist + another cart add
  await nav(send, events, `${BASE}/product/oxford-classic`);
  console.log("wishlist click:", await evalJs(send, `(() => {
    const b = document.querySelector('button[aria-label="Save to wishlist"]');
    if (!b) return 'NOT FOUND';
    b.click(); return 'clicked';
  })()`));
  await sleep(800);
  console.log("add-to-cart (detail) click:", await evalJs(send, clickByText("Add to Cart")));
  await sleep(1200);
  console.log("cart after 2 adds:", await evalJs(send, "localStorage.getItem('shop-strike-cart')"));
  console.log("wishlist after save:", await evalJs(send, "localStorage.getItem('shop-strike-wishlist')"));

  // Reload persistence
  await send("Page.reload", { ignoreCache: false });
  await sleep(3000);
  console.log("AFTER RELOAD cart:", await evalJs(send, "localStorage.getItem('shop-strike-cart')"));
  console.log("AFTER RELOAD wishlist:", await evalJs(send, "localStorage.getItem('shop-strike-wishlist')"));
  console.log("AFTER RELOAD guestId:", await evalJs(send, "localStorage.getItem('shop-strike-guest-id')"));

  // Guest profile
  await nav(send, events, `${BASE}/account`);
  const acctText = await evalJs(send, "document.body.innerText");
  console.log("account has 'Guest User':", acctText.includes("Guest User"));
  console.log("account has 'Guest' badge:", acctText.includes("Guest"));
  console.log("account has 'Guest Account' heading:", acctText.includes("Guest Account"));
  await shot(send, "guest-account-desktop.png");

  // Orders tab before checkout
  console.log("orders tab click:", await evalJs(send, clickByText("Orders")));
  await sleep(800);
  console.log("orders empty state:", await evalJs(send, "document.body.innerText.includes('No orders yet')"));

  // Login page: Google only, no email
  await nav(send, events, `${BASE}/login`);
  console.log("login has email input:", await evalJs(send, "!!document.querySelector('input[type=email]')"));
  console.log("login has Google button:", await evalJs(send, "[...document.querySelectorAll('button')].some(b => b.textContent.includes('Continue with Google'))"));
  console.log("login mentions email sign-in:", await evalJs(send, "document.body.innerText.toLowerCase().includes('continue with email')"));
  await shot(send, "guest-login-desktop.png");

  // Login modal from header: Google only
  console.log("open modal:", await evalJs(send, `(() => {
    const b = document.querySelector('button[aria-label="Account — sign in"]');
    if (!b) return 'BUTTON NOT FOUND';
    b.click(); return 'clicked';
  })()`));
  await sleep(1200);
  console.log("modal has email input:", await evalJs(send, "!!document.querySelector('[role=dialog] input[type=email]')"));
  console.log("modal has Google button:", await evalJs(send, "[...document.querySelectorAll('[role=dialog] button')].some(b => b.textContent.includes('Continue with Google'))"));
  await shot(send, "guest-modal-desktop.png");
  await evalJs(send, "document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))");
  await sleep(800);

  // Checkout: guest fields, no OTP section (no SMS provider)
  await nav(send, events, `${BASE}/cart`);
  console.log("checkout open:", await evalJs(send, clickByText("Checkout")));
  await sleep(1500);
  console.log("checkout has Full name:", await evalJs(send, "document.body.innerText.toUpperCase().includes('FULL NAME')"));
  console.log("checkout has Phone:", await evalJs(send, "document.body.innerText.toUpperCase().includes('PHONE')"));
  console.log("checkout has Delivery address:", await evalJs(send, "document.body.innerText.toUpperCase().includes('DELIVERY ADDRESS')"));
  console.log("checkout has OTP section:", await evalJs(send, "document.body.innerText.includes('Verify your phone number')"));
  await shot(send, "guest-checkout-desktop.png");

  // Fill + place order (local fallback — backend not configured)
  console.log("fill form:", await evalJs(send, `(() => {
    const set = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', {bubbles: true})); };
    const inputs = [...document.querySelectorAll('[role=dialog] input')];
    const name = inputs.find(i => i.placeholder === 'Your name');
    const phone = inputs.find(i => i.placeholder === '01XXXXXXXXX');
    const addr = document.querySelector('[role=dialog] textarea');
    if (!name || !phone || !addr) return 'FIELDS NOT FOUND';
    set(name, 'Guest Tester'); set(phone, '01712345678');
    const ts = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    ts.call(addr, 'House 12, Road 5, Dhanmondi, Dhaka'); addr.dispatchEvent(new Event('input', {bubbles: true}));
    return 'filled';
  })()`));
  await sleep(500);
  console.log("place order click:", await evalJs(send, clickByText("Place Order")));
  await sleep(3000);
  const confirmText = await evalJs(send, "document.body.innerText");
  console.log("confirmation shown:", confirmText.includes("Order placed"));
  console.log("order number:", (confirmText.match(/SS-\d{5}/) || ["NONE"])[0]);
  console.log("fallback honesty line:", confirmText.includes("saved on this device"));
  console.log("local orders:", await evalJs(send, "localStorage.getItem('shop-strike-orders')"));
  console.log("cart cleared after order:", await evalJs(send, "localStorage.getItem('shop-strike-cart')"));
  await shot(send, "guest-confirm-desktop.png");

  // Orders tab now lists the order
  await nav(send, events, `${BASE}/account`);
  console.log("orders tab click 2:", await evalJs(send, clickByText("Orders")));
  await sleep(800);
  const ordersText = await evalJs(send, "document.body.innerText");
  console.log("orders tab lists SS order:", /SS-\d{5}/.test(ordersText));
  console.log("orders tab 'Saved on this device':", ordersText.includes("Saved on this device"));
  await shot(send, "guest-orders-desktop.png");

  ws.close();
  console.log("PART A DONE");
}

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
