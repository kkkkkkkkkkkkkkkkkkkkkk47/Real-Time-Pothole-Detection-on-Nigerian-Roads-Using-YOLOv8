// Run against app.py and a headless Chromium instance on debugging port 9222.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

async function main() {
  const pages = await (await fetch('http://127.0.0.1:9222/json/list')).json();
  const ws = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = event => {
    const data = JSON.parse(event.data);
    if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.text);
    if (pending.has(data.id)) {
      const {resolve, reject} = pending.get(data.id);
      pending.delete(data.id);
      data.error ? reject(new Error(JSON.stringify(data.error))) : resolve(data.result);
    }
  };
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, {resolve, reject});
    ws.send(JSON.stringify({id, method, params}));
  });
  const evaluate = async expression => {
    const response = await call('Runtime.evaluate', {expression, returnByValue:true, awaitPromise:true});
    if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
    return response.result.value;
  };
  const waitFor = async expression => {
    const started = Date.now();
    while (!await evaluate(expression)) {
      if (Date.now() - started > 120000) throw new Error(`Timed out: ${expression}`);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  };
  try {
    await call('Runtime.enable');
    await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride', {width:1440, height:1080, deviceScaleFactor:1, mobile:false});
    await call('Page.navigate', {url:'http://127.0.0.1:5000/'});
    await waitFor(`document.getElementById('modelStatus')?.textContent === 'Model ready'`);
    assert.equal(await evaluate(`getComputedStyle(document.getElementById('loading')).display`), 'none');
    const doc = await call('DOM.getDocument');
    const input = await call('DOM.querySelector', {nodeId:doc.root.nodeId, selector:'#fileInput'});
    const folder = path.resolve('public_baseline/test/images');
    const sample = fs.readdirSync(folder).filter(name => /\.jpg$/i.test(name)).sort()[0];
    await call('DOM.setFileInputFiles', {nodeId:input.nodeId, files:[path.join(folder,sample)]});
    await waitFor(`!document.getElementById('runButton').disabled`);
    assert.equal(await evaluate(`document.getElementById('emptyState').hidden`), true);
    await evaluate(`document.getElementById('runButton').click()`);
    await waitFor(`!document.getElementById('runButton').disabled`);
    assert.equal(await evaluate(`document.getElementById('downloadReport').disabled`), false);
    console.log('Detection:', await evaluate(`({count:document.getElementById('countMetric').textContent, hint:document.getElementById('hint').textContent, checkpoint:document.getElementById('modelStatus').title})`));
    await evaluate(`document.getElementById('originalButton').click()`);
    assert.equal(await evaluate(`document.getElementById('resultImage').src.startsWith('blob:')`), true);
    await evaluate(`document.getElementById('annotatedButton').click()`);
    assert.equal(await evaluate(`document.getElementById('resultImage').src.startsWith('data:image/')`), true);
    const screenshot = await call('Page.captureScreenshot', {format:'png', captureBeyondViewport:true});
    fs.writeFileSync('runs/frontend-desktop.png', Buffer.from(screenshot.data,'base64'));
    const downloads = path.resolve('runs/browser-downloads', String(Date.now()));
    fs.mkdirSync(downloads,{recursive:true});
    await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
    await evaluate(`document.getElementById('downloadReport').click(); document.getElementById('downloadImage').click()`);
    const reportPath = path.join(downloads,sample.replace(/\.[^.]+$/,'')+'-report.json');
    const imagePath = path.join(downloads,sample.replace(/\.[^.]+$/,'')+'-detected.jpg');
    for(let n=0;n<50 && (!fs.existsSync(reportPath)||!fs.existsSync(imagePath));n++) await new Promise(resolve=>setTimeout(resolve,100));
    assert.ok(fs.existsSync(reportPath));
    assert.ok(fs.existsSync(imagePath));
    const report = JSON.parse(fs.readFileSync(reportPath));
    assert.ok(report.checkpoint); assert.ok(Array.isArray(report.detections));
    const health = await (await fetch('http://127.0.0.1:5000/api/health')).json();
    assert.equal(report.checkpoint, health.checkpoint);
    assert.equal(report.confidence,0.2);
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    assert.equal(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth`),true);
    const mobile = await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
    fs.writeFileSync('runs/frontend-mobile.png',Buffer.from(mobile.data,'base64'));
    await evaluate(`document.getElementById('resetButton').click()`);
    assert.equal(await evaluate(`document.getElementById('downloadReport').disabled && document.getElementById('resultImage').hidden && !document.getElementById('emptyState').hidden`),true);
    await evaluate(`document.getElementById('sampleButton').click()`);
    await waitFor(`!document.getElementById('runButton').disabled`);
    assert.ok(await evaluate(`document.getElementById('fileDetails').textContent.startsWith('sample-road.jpg')`));
    if (process.argv.includes('--camera')) {
      await evaluate(`document.getElementById('cameraButton').click()`);
      await waitFor(`!document.getElementById('captureButton').disabled`);
      await evaluate(`document.getElementById('captureButton').click()`);
      await waitFor(`document.getElementById('fileDetails').textContent.startsWith('road-')`);
      await evaluate(`document.getElementById('runButton').click()`);
      await waitFor(`!document.getElementById('runButton').disabled`);
      assert.equal(await evaluate(`document.getElementById('downloadReport').disabled`), false);
      await evaluate(`document.getElementById('resetButton').click()`);
      assert.equal(await evaluate(`document.getElementById('cameraVideo').srcObject`),null);
      console.log('PASS: simulated camera capture, prediction, and camera release.');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: browser upload, inference, original/annotated views, image/report downloads, mobile layout, reset, sample selection, no uncaught browser errors.');
  } finally { ws.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1});
