const $ = id => document.getElementById(id);
let file = null, original = null, result = null, stream = null, busy = false, version = 0, thresholdChanged = false;
function message(text, error = false) {
  $('hint').textContent = text;
  $('hint').classList.toggle('error', error);
}
function controls() {
  for (const id of ['runButton', 'resetButton', 'originalButton']) $(id).disabled = busy || !file;
  for (const id of ['annotatedButton', 'downloadImage', 'downloadReport']) $(id).disabled = busy || !result;
  for (const id of ['browseButton', 'fileInput', 'confidence', 'sampleButton']) $(id).disabled = busy;
  $('captureButton').disabled = busy || !stream || !$('cameraVideo').videoWidth;
  $('loading').hidden = !busy;
  $('canvasWrap').setAttribute('aria-busy', String(busy));
}
function view(annotated) {
  $('resultImage').src = annotated && result ? result.image : original;
  $('resultImage').alt = annotated ? 'Road image with detected potholes outlined' : 'Original road image';
  $('originalButton').setAttribute('aria-pressed', String(!annotated));
  $('annotatedButton').setAttribute('aria-pressed', String(annotated));
}
function clearResult() {
  result = null;
  $('countMetric').textContent = '—';
  $('latencyMetric').textContent = '—';
  $('detectionList').replaceChildren();
  $('resultNote').textContent = 'Run detection to inspect this image and enable exports.';
}
async function chooseFile(next) {
  if (busy || !next) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type)) return message('Choose a JPG, PNG or WebP image.', true);
  if (next.size > 15 * 1024 * 1024) return message('Choose an image smaller than 15 MB.', true);
  const current = ++version;
  const url = URL.createObjectURL(next);
  const preview = new Image();
  preview.src = url;
  try {
    await preview.decode();
    if (current !== version || busy) { URL.revokeObjectURL(url); return; }
    if (original) URL.revokeObjectURL(original);
    original = url;
    file = next;
    clearResult();
    $('imageDimensions').textContent = `${preview.naturalWidth} × ${preview.naturalHeight} px`;
    $('fileDetails').textContent = `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} MB`;
    $('emptyState').hidden = true;
    $('resultImage').hidden = false;
    $('resultBadge').textContent = 'Ready to inspect';
    view(false);
    message('Image ready. Run detection to locate potholes.');
    controls();
  } catch {
    URL.revokeObjectURL(url);
    if (current === version) message('This image could not be opened. Try another file.', true);
  }
}
$('browseButton').onclick = event => { event.stopPropagation(); $('fileInput').click(); };
$('dropzone').onclick = event => { if (!busy && event.target !== $('fileInput')) $('fileInput').click(); };
$('fileInput').accept = 'image/jpeg,image/png,image/webp';
$('fileInput').onchange = () => { chooseFile($('fileInput').files[0]); $('fileInput').value = ''; };
$('sampleButton').onclick = async () => {
  const current = ++version;
  $('sampleButton').disabled = true;
  try {
    const response = await fetch('/api/sample');
    if (!response.ok) throw new Error('Sample unavailable. Please upload your own image.');
    const blob = await response.blob();
    if (current === version && !busy) await chooseFile(new File([blob], 'sample-road.jpg', {type:'image/jpeg'}));
  } catch (error) { if (current === version) message(error.message, true); }
  finally { controls(); }
};
for (const type of ['dragenter', 'dragover', 'dragleave', 'drop']) {
  $('dropzone').addEventListener(type, event => {
    event.preventDefault();
    $('dropzone').classList.toggle('dragging', !busy && ['dragenter', 'dragover'].includes(type));
    if (type === 'drop') chooseFile(event.dataTransfer.files[0]);
  });
}
$('confidence').oninput = () => {
  thresholdChanged = true;
  $('confidenceValue').textContent = `${$('confidence').value}%`;
  if (result) message(`Run again to apply ${$('confidence').value}%. Current results use ${Math.round(result.confidence * 100)}%.`);
};
$('originalButton').onclick = () => view(false);
$('annotatedButton').onclick = () => view(true);
function stopCamera() {
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
  $('cameraVideo').srcObject = null;
  $('cameraWrap').hidden = true;
  $('cameraButton').textContent = 'Use camera';
  controls();
}
$('cameraButton').onclick = async () => {
  if (stream) { stopCamera(); return; }
  $('cameraButton').disabled = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    $('cameraVideo').srcObject = stream;
    $('cameraWrap').hidden = false;
    $('cameraButton').textContent = 'Close camera';
    message('Position your camera, then capture a frame to inspect.');
  } catch { message('Camera unavailable. Allow camera access in your browser or upload an image.', true); }
  finally { $('cameraButton').disabled = false; controls(); }
};
$('cameraVideo').addEventListener('loadeddata', controls);
$('captureButton').onclick = () => {
  if (busy || !$('cameraVideo').videoWidth) return;
  const canvas = document.createElement('canvas');
  canvas.width = $('cameraVideo').videoWidth;
  canvas.height = $('cameraVideo').videoHeight;
  canvas.getContext('2d').drawImage($('cameraVideo'), 0, 0);
  canvas.toBlob(blob => {
    if (blob) chooseFile(new File([blob], `road-${Date.now()}.jpg`, { type: 'image/jpeg' }));
    else message('Could not capture a frame. Please try again.', true);
  }, 'image/jpeg', 0.92);
};
window.addEventListener('pagehide', stopCamera);
$('resetButton').onclick = () => {
  ++version;
  file = null;
  if (original) URL.revokeObjectURL(original);
  original = null;
  clearResult();
  $('resultImage').removeAttribute('src');
  $('resultImage').hidden = true;
  $('emptyState').hidden = false;
  $('resultBadge').textContent = 'Waiting';
  $('imageDimensions').textContent = 'No image selected';
  $('fileDetails').textContent = 'JPG, PNG or WebP · up to 15 MB';
  $('originalButton').setAttribute('aria-pressed', 'true');
  $('annotatedButton').setAttribute('aria-pressed', 'false');
  message('Add an image to begin.');
  stopCamera();
};
$('runButton').onclick = async () => {
  if (!file || busy) return;
  ++version;
  busy = true;
  clearResult();
  view(false);
  controls();
  $('resultBadge').textContent = 'Inspecting';
  message('Inspecting your image. The first run may take a little longer.');
  const body = new FormData();
  body.append('image', file);
  body.append('confidence', Number($('confidence').value) / 100);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);
  try {
    const response = await fetch('/api/predict', { method: 'POST', body, signal: controller.signal });
    const data = await response.json().catch(() => { throw new Error('The server could not process this image. Please try again.'); });
    if (!response.ok) throw new Error(data.error || 'Detection failed. Please try again.');
    result = { ...data, filename: file.name, inspected_at: new Date().toISOString() };
    view(true);
    $('countMetric').textContent = data.count;
    $('latencyMetric').textContent = `${data.latency_ms} ms`;
    $('resultBadge').textContent = data.count ? 'Potholes detected' : 'No detections';
    for (const [index, item] of data.detections.entries()) {
      const row = document.createElement('div');
      row.className = 'detection-item';
      const label = document.createElement('strong');
      label.textContent = `Pothole ${index + 1}`;
      const value = document.createElement('span');
      value.textContent = `${(item.confidence * 100).toFixed(1)}% confidence`;
      row.append(label, value);
      $('detectionList').append(row);
    }
    if (!data.count) $('detectionList').textContent = 'No potholes detected at this threshold. Try a lower threshold or a clearer image.';
    $('resultNote').textContent = `Results at ${Math.round(data.confidence * 100)}% confidence threshold. Processing time covers the server prediction call, not camera or upload time.`;
    message('Inspection complete. Compare views or download your findings.');
  } catch (error) {
    $('resultBadge').textContent = 'Try again';
    message(error.name === 'AbortError' ? 'The request timed out. Please try again.' : error.message, true);
  } finally { clearTimeout(timeout); busy = false; controls(); }
};
function download(url, name) {
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
}
$('downloadImage').onclick = () => {
  if (result) download(result.image, `${result.filename.replace(/\.[^.]+$/, '')}-detected.jpg`);
};
$('downloadReport').onclick = () => {
  if (!result) return;
  const { image, ...report } = result;
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
  download(url, `${result.filename.replace(/\.[^.]+$/, '')}-report.json`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
fetch('/api/health').then(response => {
  if (!response.ok) throw new Error();
  return response.json();
}).then(data => {
  $('modelStatus').textContent = data.ready ? 'Model ready' : 'Model unavailable';
  $('modelStatus').title = data.checkpoint || '';
  $('modelMetric').title = data.checkpoint || '';
  if (!thresholdChanged && !busy && !result && Number.isFinite(data.default_confidence)) {
    $('confidence').value = Math.round(data.default_confidence * 100);
    $('confidenceValue').textContent = `${$('confidence').value}%`;
  }
  document.querySelector('.status-dot').classList.toggle('ready', data.ready);
}).catch(() => {
  $('modelStatus').textContent = 'Server offline';
  message('Cannot reach the server. Start app.py and refresh this page.', true);
});
controls();
