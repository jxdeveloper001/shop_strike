// Guest persistence with a CLEAN browser close: add items, close Chrome
// via CDP Browser.close (clean shutdown, flushes storage), relaunch with
// the same profile and check everything survived.
import fs from "fs";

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
  const mode = process.argv[2]; // "setup" | "check"
  const { ws, send, events } = await connect();
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
  });

  if (mode === "setup") {
    await nav(send, events, `${BASE}/shop`);
    console.log("clear:", await evalJs(send, "localStorage.clear(); 'cleared'"));
    await nav(send, events, `${BASE}/product/oxford-classic`);
    console.log("guestId:", await evalJs(send, "localStorage.getItem('shop-strike-guest-id')"));
    console.log("wish click:", await evalJs(send, `(() => {
      const b = document.querySelector('button[aria-label="Save to wishlist"]');
      if (!b) return 'NOT FOUND'; b.click(); return 'clicked';
    })()`));
    await sleep(800);
    console.log("add click:", await evalJs(send, `(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Add to Cart');
      if (!b) return 'NOT FOUND'; b.click(); return 'clicked';
    })()`));
    await sleep(1500);
    console.log("before close cart:", await evalJs(send, "localStorage.getItem('shop-strike-cart')"));
    console.log("before close wishlist:", await evalJs(send, "localStorage.getItem('shop-strike-wishlist')"));
    // Clean shutdown so Chrome flushes localStorage to disk.
    await send("Browser.close");
    await sleep(2000);
    console.log("SETUP DONE — browser closed cleanly");
  } else {
    await nav(send, events, `${BASE}/`);
    console.log("AFTER CLEAN REOPEN guestId:", await evalJs(send, "localStorage.getItem('shop-strike-guest-id')"));
    console.log("AFTER CLEAN REOPEN cart:", await evalJs(send, "localStorage.getItem('shop-strike-cart')"));
    console.log("AFTER CLEAN REOPEN wishlist:", await evalJs(send, "localStorage.getItem('shop-strike-wishlist')"));
    ws.close();
    console.log("CHECK DONE");
  }
}

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
