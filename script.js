const form = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');
const result = document.getElementById('result');
const uploadedList = document.getElementById('uploadedList');
const recentList = document.getElementById('recentList');

function readCookieJson(name) {
  const v = document.cookie.split('; ').find(r => r.startsWith(name+'='));
  if (!v) return [];
  try { return JSON.parse(decodeURIComponent(v.split('=')[1])); } catch(e) { return []; }
}

function writeCookieJson(name, arr, minutes = 10) {
  const expires = new Date(Date.now() + minutes*60*1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(JSON.stringify(arr))}; expires=${expires}; path=/`;
}

function showRecent() {
  const recent = readCookieJson('lastUploads');
  recentList.innerHTML = '';
  if (!recent.length) { recentList.innerHTML = '<li>No recent uploads</li>'; return; }
  recent.forEach(item => {
    const li = document.createElement('li'); li.className='recent-item';
    li.innerHTML = `<img src="${item.url}" alt="thumb"><div><a href="${item.url}" target="_blank">${item.url}</a><div style="font-size:12px;color:#666">${item.time}</div></div>`;
    recentList.appendChild(li);
  })
}

showRecent();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const file = fileInput.files[0];
  if (!file) return alert('Choose a file');
  const fd = new FormData();
  fd.append('image', file);
  fd.append('uploader', document.getElementById('uploader').value || '');
  const res = await fetch('api.php', { method:'POST', body: fd });
  const json = await res.json();
  if (json.success) {
    result.classList.remove('hidden');
    uploadedList.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `<a href="${json.url}" target="_blank"><img src="${json.url}" alt="uploaded"></a><p><a href="${json.url}" target="_blank">${json.url}</a></p>`;
    uploadedList.appendChild(wrapper);
    const recent = readCookieJson('lastUploads');
    recent.unshift({url: json.url, time: new Date().toLocaleString()});
    if (recent.length > 20) recent.splice(20);
    writeCookieJson('lastUploads', recent, 10);
    showRecent();
  } else {
    alert(json.error || 'Upload failed');
  }
});

const drop = document.querySelector('.file-drop');
['dragenter','dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('hover'); }));
['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('hover'); }));
drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) { fileInput.files = e.dataTransfer.files; } });