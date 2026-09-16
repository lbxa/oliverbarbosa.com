/** Real Chrome regressions. Requires agent-browser >=0.31.1 and a running app. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const url = process.env.WINDOW_TEST_URL ?? "http://localhost:3000/";
const session = execFileSync("agent-browser", ["session", "id", "--scope", "worktree", "--prefix", "next-dev-loop-window-regression"], { encoding: "utf8" }).trim();
const output = "output/window-server";
mkdirSync(output, { recursive: true });
const checks = [];
const run = (args, input) => {
  const result = JSON.parse(execFileSync("agent-browser", ["--session", session, "--restore", "--json", ...args], {
    encoding: "utf8", input, timeout: 30000, maxBuffer: 8 * 1024 * 1024,
  }));
  assert.equal(result.success, true, JSON.stringify(result));
  return result.data;
};
const evaluate = (source) => run(["eval", "--stdin"], source).result;
const check = (name, source) => {
  assert.equal(evaluate(source), true, name);
  checks.push(name);
  console.log(`PASS ${name}`);
};
const click = (selector) => run(["click", selector]);
const find = (role, name) => run(["find", "role", role, "click", "--name", name, "--exact"]);
const menu = (name) => { find("menuitem", "Window"); find("menuitem", name); };
const frame = (id) => `[data-window-id="${id}"]`;
const rail = frame("project:parramatta-light-rail");
const bridge = frame("project:olivers-bridge");
const control = (root, label) => `${root} [aria-label="${label}"]`;

try {
  run(["--headed", "--enable", "react-devtools", "open", url]);
  run(["set", "viewport", "1280", "900"]);
  run(["wait", "--load", "networkidle"]);
  find("button", "Light Rail Yard");
  run(["wait", rail]);
  run(["wait", "--load", "networkidle"]);
  evaluate(`window.wsTest = { rail: document.querySelector('${rail} .window-body') }; wsTest.rail.scrollTop=220;`);
  find("button", "Samatha Riley Bridge");
  run(["wait", bridge]);
  run(["wait", "--load", "networkidle"]);
  evaluate(`wsTest.bridge=document.querySelector('${bridge} .window-body'); wsTest.bridge.scrollTop=130; wsTest.order=[...document.querySelectorAll('[data-window-id]')].map(e=>e.dataset.windowId).join();`);
  const initialFrames = run(["react", "tree"]).tree.split("\n").filter((line) => / WindowFrame key=/.test(line));
  assert.equal(initialFrames.length, 3, "React introspection must identify the three live frames");
  click(`${rail} header`);
  check("activation preserves both scroll offsets and mount order", `wsTest.rail.scrollTop===220 && wsTest.bridge.scrollTop===130 && wsTest.order===[...document.querySelectorAll('[data-window-id]')].map(e=>e.dataset.windowId).join()`);
  menu("Samatha Riley Bridge");
  check("switching back preserves the other scroll offset", `wsTest.bridge.scrollTop===130 && document.querySelector('${bridge}').dataset.active==='true'`);
  menu("Light Rail Yard");
  click(control(rail, "Collapse window"));
  click(control(rail, "Expand window"));
  check("collapse preserves the original content node and scroll", `wsTest.rail===document.querySelector('${rail} .window-body') && wsTest.rail.scrollTop===220`);
  click(control(rail, "Minimize window"));
  check("minimized frame is hidden and another window owns keyboard focus", `!wsTest.rail.checkVisibility() && document.activeElement.closest('[data-window-id]')?.dataset.windowId==='project:olivers-bridge'`);
  menu("Light Rail Yard (minimized)");
  check("window list restores the same content and scroll", `wsTest.rail.checkVisibility() && wsTest.rail.scrollTop===220 && wsTest.rail===document.querySelector('${rail} .window-body')`);
  evaluate(`wsTest.rect=document.querySelector('${rail}').getBoundingClientRect().toJSON();`);
  click(control(rail, "Maximize window"));
  check("maximize fills the desktop work area", `(()=>{const r=document.querySelector('${rail}').getBoundingClientRect();return r.x===0 && r.y===28 && r.width===innerWidth && r.height===innerHeight-28})()`);
  click(control(rail, "Restore window size"));
  check("restore recovers the prior window bounds", `(()=>{const r=document.querySelector('${rail}').getBoundingClientRect();return ['x','y','width','height'].every(k=>Math.abs(r[k]-wsTest.rect[k])<1)})()`);

  // Real keyboard movement/resize, without invoking application internals.
  run(["focus", `${rail} header [role="button"]`]);
  evaluate(`wsTest.x=document.querySelector('${rail}').getBoundingClientRect().x;`);
  run(["press", "ArrowRight"]);
  check("title-bar arrows move a window", `document.querySelector('${rail}').getBoundingClientRect().x===wsTest.x+16`);
  run(["focus", `${rail} button[aria-label^="Resize "]`]);
  evaluate(`wsTest.width=document.querySelector('${rail}').getBoundingClientRect().width;`);
  run(["press", "ArrowRight"]);
  check("resize-grip arrows resize a window", `document.querySelector('${rail}').getBoundingClientRect().width===wsTest.width+16`);

  for (const [shortcut, expected] of [["Alt+Backquote", "project:olivers-bridge"], ["Alt+Backquote", "welcome"], ["Alt+Shift+Backquote", "project:olivers-bridge"]]) {
    run(["press", shortcut]);
    check(`keyboard cycle ${shortcut} activates ${expected}`, `document.activeElement.closest('[data-window-id]')?.dataset.windowId==='${expected}' && document.querySelector('[data-window-id="${expected}"]').dataset.active==='true'`);
  }
  menu("Light Rail Yard");

  // Each terminal event must roll back a speculative gesture; test real capture.
  for (const cancel of ["Escape", "pointercancel", "lostpointercapture", "blur", "viewport resize"]) {
    const point = evaluate(`(()=>{const r=document.querySelector('${rail} header').getBoundingClientRect();wsTest.rect=document.querySelector('${rail}').getBoundingClientRect().toJSON();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    run(["mouse", "move", String(point.x), String(point.y)]);
    run(["mouse", "down", "left"]);
    run(["mouse", "move", String(point.x+70), String(point.y+40)]);
    if (cancel === "Escape") run(["press", "Escape"]);
    else if (cancel === "viewport resize") run(["set", "viewport", "1270", "900"]);
    else if (cancel === "blur") evaluate('window.dispatchEvent(new Event("blur"))');
    else evaluate(`document.querySelector('${rail} header').dispatchEvent(new PointerEvent('${cancel}', {pointerId:1}))`);
    run(["mouse", "up", "left"]);
    check(`${cancel} cancels a drag without committing pixels`, `(()=>{const r=document.querySelector('${rail}').getBoundingClientRect();return ['x','y','width','height'].every(k=>Math.abs(r[k]-wsTest.rect[k])<1)})()`);
  }
  const dragStart = evaluate(`(()=>{const r=document.querySelector('${rail} header').getBoundingClientRect();wsTest.rect=document.querySelector('${rail}').getBoundingClientRect().toJSON();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  run(["mouse", "move", String(dragStart.x), String(dragStart.y)]);
  run(["mouse", "down", "left"]);
  run(["mouse", "move", String(dragStart.x+40), String(dragStart.y+30)]);
  run(["mouse", "up", "left"]);
  menu("Samatha Riley Bridge");
  menu("Light Rail Yard");
  check("a released drag commits its placement across later activation", `(()=>{const r=document.querySelector('${rail}').getBoundingClientRect();return Math.abs(r.x-wsTest.rect.x-40)<1 && Math.abs(r.y-wsTest.rect.y-30)<1})()`);
  run(["focus", `${rail} header [role="button"]`]);
  const commandStart = evaluate(`(()=>{const r=document.querySelector('${rail} header').getBoundingClientRect();wsTest.rect=document.querySelector('${rail}').getBoundingClientRect().toJSON();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  run(["mouse", "move", String(commandStart.x), String(commandStart.y)]);
  run(["mouse", "down", "left"]);
  run(["mouse", "move", String(commandStart.x+30), String(commandStart.y+20)]);
  run(["press", "Enter"]);
  run(["mouse", "up", "left"]);
  check("maximize during a drag cancels the preview before applying new geometry", `document.querySelector('${rail}').getBoundingClientRect().width===innerWidth`);
  click(control(rail, "Restore window size"));
  check("restore after an interrupted drag uses the last committed placement", `(()=>{const r=document.querySelector('${rail}').getBoundingClientRect();return Math.abs(r.x-wsTest.rect.x)<1 && Math.abs(r.y-wsTest.rect.y)<1})()`);

  // Native modal must win over desktop shortcuts and return focus on dismissal.
  const galleryButton = `${rail} button[aria-haspopup="dialog"]`;
  run(["scrollintoview", `${rail} section[aria-label$="gallery"] figure:first-child button`]);
  run(["find", "first", galleryButton, "click"]);
  check("gallery owns native modal focus", `document.querySelector('dialog:modal')?.contains(document.activeElement)===true`);
  run(["press", "Alt+Shift+d"]);
  check("desktop shortcuts yield to modal dialogs", `document.querySelector('dialog:modal')!==null && document.querySelector('${rail}').dataset.minimized==='false'`);
  run(["press", "Escape"]);
  check("modal Escape returns focus to its gallery trigger", `document.querySelector('dialog:modal')===null && document.activeElement.matches('${galleryButton}')`);
  evaluate('wsTest.focus=document.activeElement; wsTest.offset=wsTest.rail.scrollTop;');
  menu("Samatha Riley Bridge");
  menu("Light Rail Yard");
  check("reactivation restores the last focused content without scrolling", 'document.activeElement===wsTest.focus && wsTest.rail.scrollTop===wsTest.offset');

  menu("Show Desktop");
  check("Show Desktop retains hidden windows and exposes the desktop", `[...document.querySelectorAll('[data-window-id]')].every(e=>e.hidden) && document.querySelectorAll('[data-window-id]').length===3`);
  const icon = '[data-icon="parramatta-light-rail"]';
  const iconStart = evaluate(`(()=>{const r=document.querySelector('${icon}').getBoundingClientRect();wsTest.iconRect=r.toJSON();return {x:r.x+r.width/2,y:r.y+20}})()`);
  run(["mouse", "move", String(iconStart.x), String(iconStart.y)]);
  run(["mouse", "down", "left"]);
  run(["mouse", "move", String(iconStart.x-120), String(iconStart.y+50)]);
  run(["press", "Escape"]);
  run(["mouse", "up", "left"]);
  check("cancelling an icon drag restores layout and does not open the file", `(()=>{const r=document.querySelector('${icon}').getBoundingClientRect();return r.x===wsTest.iconRect.x && r.y===wsTest.iconRect.y && [...document.querySelectorAll('[data-window-id]')].every(e=>e.hidden)})()`);
  run(["mouse", "move", "20", "60"]);
  run(["mouse", "down", "left"]);
  run(["mouse", "move", "300", "300"]);
  run(["press", "Escape"]);
  run(["mouse", "up", "left"]);
  check("marquee cancellation releases capture and removes its preview", `!document.querySelector('main').hasPointerCapture(1) && [...document.querySelectorAll('main > [aria-hidden]')].every(e=>!e.checkVisibility())`);
  menu("Light Rail Yard (minimized)");
  run(["set", "viewport", "390", "844"]);
  menu("Samatha Riley Bridge (minimized)");
  check("mobile can restore and switch windows from the menu", `document.querySelector('${rail}').inert && !document.querySelector('${bridge}').inert && document.querySelector('${bridge}').getBoundingClientRect().width===390`);
  menu("Light Rail Yard");
  check("mobile switching preserves the same application node", `!document.querySelector('${rail}').inert && wsTest.rail===document.querySelector('${rail} .window-body')`);
  run(["screenshot", `${output}/mobile.png`]);
  run(["set", "viewport", "1280", "900"]);
  // React's alternate fibers can receive different inspector IDs between
  // commits. Check the keyed frame set here; retained DOM references above
  // prove that content was not remounted or replaced.
  const frameKeys = (lines) => lines.map((line) => line.split("key=")[1]);
  assert.deepEqual(frameKeys(run(["react", "tree"]).tree.split("\n").filter((line) => / WindowFrame key=/.test(line))), frameKeys(initialFrames));
  checks.push("React retains the keyed frame set across activation and visibility transitions");
  menu("Show Desktop");
  find("button", "samatha-riley-bridge.glb");
  run(["wait", "--text", "GLB · 5 meshes"]);
  evaluate(`wsTest.canvas=document.querySelector('canvas[aria-label="Bridge CAD viewport"]')`);
  find("button", "Wireframe");
  click(control(frame("cad"), "Minimize window"));
  menu("Samatha Riley Bridge — CAD (minimized)");
  check("CAD keeps its canvas and display state while minimized", `wsTest.canvas===document.querySelector('canvas[aria-label="Bridge CAD viewport"]') && [...document.querySelectorAll('${frame("cad")} button')].some(e=>e.textContent==='Wireframe' && e.getAttribute('aria-pressed')==='true')`);
  run(["screenshot", `${output}/desktop.png`]);
  const react = run(["react", "tree"]);
  writeFileSync(`${output}/react-tree.json`, JSON.stringify(react, null, 2));
  find("menuitem", "File");
  find("menuitem", "Close All");
  check("Close All disposes every frame and returns focus to the desktop chrome", `document.querySelectorAll('[data-window-id]').length===0 && !wsTest.canvas.isConnected && document.activeElement.closest('main')!==null`);
  writeFileSync(`${output}/checks.json`, JSON.stringify({ url, checks, passed: checks.length }, null, 2));
  console.log(`${checks.length} browser checks passed.`);
} finally {
  run(["close"]);
}
