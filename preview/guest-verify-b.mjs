// Guest system verification — part B (after full browser restart with
// the SAME Chrome profile): cart/wishlist/guestId/orders must survive
// closing and reopening the browser. Then mobile screenshots.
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

async function main() {
  const { ws, send, events } = await connect();
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
  });

  // After a full browser restart with the same profile
  await nav(send, events, `${BASE}/`);
  console.log("AFTER REOPEN guestId:", await evalJs(send, "localStorage.getItem('shop-strike-guest-id')"));
  console.log("AFTER REOPEN cart:", await evalJs(send, "localStorage.getItem('shop-strike-cart')"));
  console.log("AFTER REOPEN wishlist:", await evalJs(send, "localStorage.getItem('shop-strike-wishlist')"));
  console.log("AFTER REOPEN orders:", await evalJs(send, "localStorage.getItem('shop-strike-orders')"));

  await nav(send, events, `${BASE}/account`);
  console.log("AFTER REOPEN account still Guest User:", await evalJs(send, "document.body.innerText.includes('Guest User')"));

  // Mobile 390
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
  });
  await nav(send, events, `${BASE}/account`);
  await shot(send, "guest-account-mobile.png");
  await nav(send, events, `${BASE}/login`);
  console.log("mobile login has email input:", await evalJs(send, "!!document.querySelector('input[type=email]')"));
  await shot(send, "guest-login-mobile.png");
  await nav(send, events, `${BASE}/cart`);
  console.log("mobile cart empty (order placed):", await evalJs(send, "document.body.innerText.includes('Your cart is empty')"));
  await shot(send, "guest-cart-mobile.png");

  ws.close();
  console.log("PART B DONE");
}

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
