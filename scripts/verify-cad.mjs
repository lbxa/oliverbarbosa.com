/** Real Chrome GLB/WRL regressions; requires agent-browser >=0.31.1. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const url = process.env.CAD_TEST_URL ?? "http://localhost:3000/";
const session = execFileSync("agent-browser", ["session", "id", "--scope", "worktree", "--prefix", "next-dev-loop-cad"], { encoding: "utf8" }).trim();
const output = "output/cad";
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
const find = (role, name) => run(["find", "role", role, "click", "--name", name, "--exact"]);
const cad = '[data-window-id="cad"]';
const canvas = `${cad} canvas[aria-label="Bridge CAD viewport"]`;
const format = (value) => run(["select", `${cad} select[aria-label="Model format"]`, value]);
const ready = (value) => run(["wait", "--text", value === "glb" ? "GLB · 5 meshes" : "WRL · 55 solids"]);
const close = () => run(["click", `${cad} button[aria-label="Close window"]`]);
const move = (x, y) => run(["mouse", "move", String(Math.round(x)), String(Math.round(y))]);
const pointText = `document.querySelector('${cad} [aria-label="Cursor coordinates"]').textContent`;

try {
  run(["--headed", "--enable", "react-devtools", "open", url]);
  run(["set", "viewport", "1280", "900"]);
  run(["wait", "--load", "networkidle"]);
  check("home does not request CAD models before opening", `!performance.getEntriesByType('resource').some(e=>/\\.(glb|wrl)$/.test(e.name))`);
  find("button", "Samatha Riley Bridge");
  run(["wait", '[data-window-id="project:olivers-bridge"] a[download][href$=".glb"]']);
  check("project exposes original DXF and supplied GLB downloads", `['glb','dxf'].every(ext=>document.querySelector('[data-window-id="project:olivers-bridge"] a[download][href="/assets/cad/samatha-riley-bridge.'+ext+'"]'))`);
  find("button", "Open in CAD");
  ready("glb");
  check("GLB is the default representation", `document.querySelector('${cad} select[aria-label="Model format"]').value==='glb' && document.querySelector('${canvas}').width>0`);
  const tree = run(["react", "tree"]).tree;
  const documentId = tree.split("\n").find((line) => line.includes(' CadDocument key="glb:0"')).trim().split(/\s+/)[1];
  const component = run(["react", "inspect", documentId]);
  assert.match(component.text, /triangles: 263660/);
  checks.push("React reports all 263660 GLB triangles ready");
  writeFileSync(`${output}/react-document.json`, JSON.stringify(component, null, 2));

  const probe = evaluate(`(()=>{const r=document.querySelector('${canvas}').getBoundingClientRect();return {x:r.x+r.width*.42,y:r.y+r.height*.62}})()`);
  move(probe.x, probe.y);
  check("cursor readout uses finite source coordinates", `${pointText}.includes('X') && !/—|NaN|Infinity/.test(${pointText})`);
  for (const [gesture, button] of [["orbit", "left"], ["pan", "right"]]) {
    evaluate(`window.cadTest={coords:${pointText}}`);
    run(["mouse", "down", button]);
    move(probe.x + 80, probe.y + 35);
    run(["mouse", "up", button]);
    move(probe.x, probe.y);
    check(`${gesture} changes the camera`, `${pointText}!==cadTest.coords`);
  }
  evaluate(`cadTest.coords=${pointText}`);
  find("button", "Zoom in");
  move(probe.x, probe.y);
  check("zoom changes the camera", `${pointText}!==cadTest.coords`);
  run(["focus", canvas]);
  run(["press", "w"]);
  check("wireframe shortcut works for GLB", `[...document.querySelectorAll('${cad} button')].some(e=>e.textContent==='Wireframe' && e.getAttribute('aria-pressed')==='true')`);
  run(["press", "w"]);
  run(["select", `${cad} select[aria-label="Standard view"]`, "Top"]);
  run(["select", `${cad} select[aria-label="Standard view"]`, "Isometric"]);
  find("button", "Fit");
  run(["screenshot", `${output}/glb-desktop.png`]);
  evaluate(`cadTest.canvas=document.querySelector('${canvas}');cadTest.context=cadTest.canvas.getContext('webgl2')`);
  format("wrl");
  ready("wrl");
  check("switching to WRL releases the previous GLB WebGL context", `!cadTest.canvas.isConnected && cadTest.context.isContextLost()`);
  check("format switching restores focus to the model picker", `document.activeElement.getAttribute('aria-label')==='Model format'`);
  find("button", "Wireframe");
  check("WRL retains its wireframe control and source download", `[...document.querySelectorAll('${cad} button')].some(e=>e.textContent==='Wireframe' && e.getAttribute('aria-pressed')==='true') && !!document.querySelector('${cad} a[download][href$=".dxf"]')`);
  find("button", "Wireframe");
  run(["screenshot", `${output}/wrl-desktop.png`]);
  for (const value of ["glb", "wrl", "glb"]) format(value);
  ready("glb");
  check("rapid switching leaves exactly one canvas and orientation cube", `document.querySelectorAll('${canvas}').length===1 && document.querySelectorAll('${cad} .cad-view-cube').length===1`);

  // Corrupt only this session's GLB response; explicit fallback must remain available.
  format("wrl");
  ready("wrl");
  run(["network", "route", "**/assets/cad/*.glb", "--body", "invalid model"]);
  format("glb");
  run(["wait", `${cad} [role="alert"]`]);
  check("GLB failure offers an explicit WRL fallback", `document.querySelector('${cad} [role="alert"]').textContent.includes('Open WRL version')`);
  find("button", "Open WRL version");
  ready("wrl");
  check("fallback opens the legacy model", `document.querySelector('${cad} select[aria-label="Model format"]').value==='wrl'`);
  format("glb");
  run(["wait", `${cad} [role="alert"]`]);
  run(["network", "unroute", "**/assets/cad/*.glb"]);
  find("button", "Reload viewer");
  ready("glb");
  check("retry recovers after a failed GLB response", `!document.querySelector('${cad} [role="alert"]')`);

  // Hold the asset fetch until cancellation; do not depend on a timing-sensitive sleep.
  format("wrl");
  ready("wrl");
  evaluate(`cadTest.fetch=window.fetch.bind(window);cadTest.aborts=0;window.fetch=(input,init)=>String(input).endsWith('.glb')?new Promise((resolve,reject)=>{init.signal.addEventListener('abort',()=>{cadTest.aborts++;reject(new DOMException('Aborted','AbortError'))},{once:true})}):cadTest.fetch(input,init)`);
  format("glb");
  run(["wait", "--text", "Opening GLB bridge model"]);
  evaluate('cadTest.before=cadTest.aborts');
  format("wrl");
  ready("wrl");
  check("switching while loading aborts the pending GLB", `cadTest.aborts>cadTest.before`);
  format("glb");
  run(["wait", "--text", "Opening GLB bridge model"]);
  evaluate('cadTest.before=cadTest.aborts');
  close();
  check("closing while loading aborts and removes the viewer", `cadTest.aborts>cadTest.before && !document.querySelector('${cad}')`);
  evaluate('window.fetch=cadTest.fetch');
  // Reset the intentional error overlay before recording clean mobile screenshots.
  run(["open", url]);
  find("button", "samatha-riley-bridge.glb");
  ready("glb");
  for (const [width, height] of [[390, 844], [844, 390]]) {
    run(["set", "viewport", String(width), String(height)]);
    check(`CAD fits ${width}×${height} with usable controls`, `(()=>{const c=document.querySelector('${canvas}').getBoundingClientRect(),t=document.querySelector('${cad} [aria-label="CAD controls"]');return c.width>250 && c.height>100 && c.left>=0 && c.right<=innerWidth && c.bottom<=innerHeight && t.scrollWidth<=t.clientWidth})()`);
    run(["screenshot", `${output}/glb-${width}.png`]);
  }
  close();
  check("closing removes the CAD canvas", `!document.querySelector('${canvas}')`);
  // Clear deliberately generated errors before framework diagnostics.
  run(["open", url]);
  writeFileSync(`${output}/checks.json`, JSON.stringify({ url, checks, passed: checks.length }, null, 2));
  console.log(`${checks.length} CAD browser checks passed.`);
} finally {
  run(["network", "unroute"]);
  run(["close"]);
}
