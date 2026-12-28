
const isTauri = !!window.__TAURI__;
const invoke = isTauri ? window.__TAURI__.core.invoke : null;
const tauriDialog = isTauri ? window.__TAURI__.dialog : null;
const tauriEvent = isTauri ? window.__TAURI__.event : null;

/* ---------- 应用内图标：Phosphor Icons（本地内联，离线可用） ---------- */
const PH = {
  upload:'<svg viewBox="0 0 256 256"><line x1="128" y1="144" x2="128" y2="32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><polyline points="216 144 216 208 40 208 40 144" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><polyline points="88 72 128 32 168 72" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/></svg>',
  squares:'<svg viewBox="0 0 256 256"><rect x="48" y="48" width="64" height="64" rx="8" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><rect x="144" y="48" width="64" height="64" rx="8" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><rect x="48" y="144" width="64" height="64" rx="8" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><rect x="144" y="144" width="64" height="64" rx="8" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/></svg>',
  filetext:'<svg viewBox="0 0 256 256"><path d="M200,224H56a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h96l56,56V216A8,8,0,0,1,200,224Z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><polyline points="152 32 152 88 208 88" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><line x1="96" y1="136" x2="160" y2="136" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><line x1="96" y1="168" x2="160" y2="168" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/></svg>',
  music:'<svg viewBox="0 0 256 256"><circle cx="180" cy="164" r="28" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><circle cx="52" cy="196" r="28" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><line x1="208" y1="72" x2="80" y2="104" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><polyline points="80 196 80 56 208 24 208 164" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/></svg>',
  folder:'<svg viewBox="0 0 256 256"><path d="M32,208V64a8,8,0,0,1,8-8H93.33a8,8,0,0,1,4.8,1.6L128,80h72a8,8,0,0,1,8,8v24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><path d="M32,208l30.18-90.53A8,8,0,0,1,69.77,112H232a8,8,0,0,1,7.59,10.53L211.09,208Z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/></svg>',
  play:'<svg viewBox="0 0 256 256"><path d="M72,39.88V216.12a8,8,0,0,0,12.15,6.69l144.08-88.12a7.82,7.82,0,0,0,0-13.38L84.15,33.19A8,8,0,0,0,72,39.88Z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/></svg>'
};

/* ---------- 通用 ---------- */
const toast = document.getElementById('toast');
function showToast(m){ toast.textContent = m; toast.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function(){ toast.classList.remove('show'); }, 3000); }
function formatSize(b){ if(b<1024) return b+' B'; if(b<1048576) return (b/1024).toFixed(1)+' KB'; return (b/1048576).toFixed(1)+' MB'; }
function formatDuration(ms){ if(!ms) return '--:--'; var s=Math.floor(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function formatBitrate(br){ return br ? Math.round(br/1000)+' kbps' : ''; }
function fileToUint8(file){ return new Promise(function(res,rej){ var r=new FileReader(); r.onload=function(){res(new Uint8Array(r.result))}; r.onerror=rej; r.readAsArrayBuffer(file); }); }
function downloadBytes(data,name){ var blob=new Blob([data]); var url=URL.createObjectURL(blob); var a=document.createElement('a'); a.href=url; a.download=name; a.click(); setTimeout(function(){URL.revokeObjectURL(url)},1500); }
function genJobId(){ return Array.from(crypto.getRandomValues(new Uint8Array(16)), function(b){return b.toString(16).padStart(2,'0')}).join(''); }

/* ---------- 视图切换 ---------- */
var navItems = [].slice.call(document.querySelectorAll('.nav-item'));
navItems.forEach(function(btn){
  btn.addEventListener('click', function(){
    navItems.forEach(function(b){ b.classList.remove('active'); });
    btn.classList.add('active');
    [].slice.call(document.querySelectorAll('.view')).forEach(function(v){ v.classList.remove('active'); });
    document.getElementById('view-'+btn.dataset.view).classList.add('active');
    if(btn.dataset.view==='library'){ loadLibrary(); }
  });
});

/* ---------- 手动解密 ---------- */
var zone = document.getElementById('zone'), input = document.getElementById('input'), list = document.getElementById('list');
var supportedExts = ['.kgg','.kgm','.kgma','.vpr','.kge','.ncm','.uc','.uc!','.kwm','.qmc0','.qmc2','.qmc3','.qmc4','.qmc6','.qmc8','.qmcflac','.qmcogg','.tkm','.mflac','.mflac0','.mflac1','.mgg','.mgg0','.mgg1','.mggl','.krc'];
function isSupportedFile(f){
  var n = f.name.toLowerCase();
  if(supportedExts.some(function(e){ return n.endsWith(e); })) return true;
  var m = n.match(/\.(mp3|flac|ogg|m4a|aac|wav|dff)$/);
  if(m){ var inner = n.slice(0, n.length - m[0].length); return supportedExts.some(function(e){ return inner.endsWith(e); }); }
  return false;
}
var ICON_MUSIC = PH.music.replace('<svg', '<svg class="ficon"');
function addFile(file){
  var item = document.createElement('div'); item.className = 'file-item';
  item.innerHTML = ICON_MUSIC + '<div class="finfo"><div class="fname"></div><div class="fmeta"></div></div><div class="fstat pending"><span class="spinner"></span>处理中</div>';
  item.querySelector('.fname').textContent = file.name;
  item.querySelector('.fmeta').textContent = formatSize(file.size);
  list.appendChild(item);
  processFile(file, item);
}
async function processFile(file, item){
  var stat = item.querySelector('.fstat');
  try{
    if(!isTauri){ throw new Error('请使用桌面版'); }
    var bytes = await fileToUint8(file);
    if(file.name.toLowerCase().endsWith('.krc')){
      var lrc = await invoke('decrypt_krc', { fileData: Array.from(bytes) });
      downloadBytes(new TextEncoder().encode(lrc), file.name.replace(/\.krc$/i,'') + '.lrc');
      stat.className = 'fstat done'; stat.textContent = '已保存 LRC';
      item.querySelector('.fmeta').textContent = formatSize(file.size) + ' → LRC';
    }else{
      var r = await invoke('decrypt_file', { fileData: Array.from(bytes), filename: file.name });
      downloadBytes(new Uint8Array(r.audio), r.title + '.' + r.format);
      stat.className = 'fstat done'; stat.textContent = '已保存';
      item.querySelector('.fmeta').textContent = formatSize(file.size) + ' → ' + formatSize(r.audio.length);
    }
  }catch(e){
    stat.className = 'fstat error'; stat.textContent = '失败: ' + ((e && e.message) || e);
    item.style.borderColor = 'var(--danger)';
  }
}
['dragenter','dragover'].forEach(function(ev){ zone.addEventListener(ev, function(e){ e.preventDefault(); zone.classList.add('dragover'); }); });
['dragleave','drop'].forEach(function(ev){ zone.addEventListener(ev, function(e){ e.preventDefault(); zone.classList.remove('dragover'); }); });
zone.addEventListener('drop', function(e){
  var files = [].slice.call(e.dataTransfer.files); if(!files.length) return;
  var ok = files.filter(isSupportedFile);
  if(ok.length < files.length) showToast('已忽略不支持的格式');
  ok.forEach(addFile);
});
zone.addEventListener('click', function(){ input.click(); });
input.addEventListener('change', function(e){ [].slice.call(e.target.files).forEach(addFile); input.value=''; });

/* ---------- 批量解密 ---------- */
var batchInput = document.getElementById('batchInput'), batchOutput = document.getElementById('batchOutput');
var batchBrowse = document.getElementById('batchBrowse'), batchOutputBrowse = document.getElementById('batchOutputBrowse');
var batchBtn = document.getElementById('batchBtn'), batchStatus = document.getElementById('batchStatus');
var batchProgress = document.getElementById('batchProgress'), batchBar = document.getElementById('batchBar');
var batchCount = document.getElementById('batchCount'), batchOutcome = document.getElementById('batchOutcome'), batchFile = document.getElementById('batchFile');
var batchRunning = false;
function saveBatch(){ try{ localStorage.setItem('batchIn', batchInput.value); localStorage.setItem('batchOut', batchOutput.value); }catch(e){} }
try{ batchInput.value = localStorage.getItem('batchIn') || ''; batchOutput.value = localStorage.getItem('batchOut') || ''; }catch(e){}
batchInput.addEventListener('change', saveBatch); batchOutput.addEventListener('change', saveBatch);
if(isTauri && tauriDialog){
  batchBrowse.addEventListener('click', async function(){ var s = await tauriDialog.open({directory:true, multiple:false}); if(s){ batchInput.value = s; saveBatch(); } });
  batchOutputBrowse.addEventListener('click', async function(){ var s = await tauriDialog.open({directory:true, multiple:false}); if(s){ batchOutput.value = s; saveBatch(); } });
}else{ batchBrowse.disabled = true; batchOutputBrowse.disabled = true; }
if(isTauri){ invoke('get_kugou_dir').then(function(d){ if(d && !batchInput.value){ batchInput.value = d; saveBatch(); } }); }
function cmpPath(p){ if(/Windows/i.test(navigator.userAgent)) return p.replace(/\//g,'\\').replace(/\\+$/,'').toLowerCase(); return p.replace(/\/+$/,''); }
batchBtn.addEventListener('click', async function(){
  if(!isTauri){ showToast('请使用桌面版'); return; }
  if(batchRunning) return;
  var id = batchInput.value.trim(), od = batchOutput.value.trim();
  if(!id){ showToast('请选择输入文件夹'); return; }
  if(!od){ showToast('请选择输出文件夹'); return; }
  if(cmpPath(id) === cmpPath(od)){ showToast('输出文件夹不能与输入相同'); return; }
  var jobId = genJobId();
  batchRunning = true; batchBtn.disabled = true; batchStatus.textContent = '正在准备…';
  batchProgress.hidden = false; batchBar.max = 1; batchBar.value = 0;
  batchCount.textContent = '正在统计文件…'; batchOutcome.textContent = ''; batchFile.textContent = '';
  var unlisten = null, last = -1;
  try{
    unlisten = await tauriEvent.listen('batch-progress', function(ev){
      var p = ev.payload;
      if(!p || p.jobId !== jobId || p.processed <= last) return;
      last = p.processed;
      batchBar.max = Math.max(p.total,1); batchBar.value = p.processed;
      batchCount.textContent = '已处理 ' + p.processed + ' / ' + p.total;
      batchOutcome.textContent = '成功 ' + p.succeeded + ' · 失败 ' + p.failed;
      batchFile.textContent = p.currentFile ? ('最近：' + p.currentFile) : '';
    });
    batchStatus.textContent = '批量处理中…';
    var r = await invoke('batch_decrypt', { inputDir: id, outputDir: od, jobId: jobId });
    batchBar.max = Math.max(r.total,1); batchBar.value = r.total;
    batchCount.textContent = '已处理 ' + (r.succeeded + r.failed) + ' / ' + r.total;
    batchOutcome.textContent = '成功 ' + r.succeeded + ' · 失败 ' + r.failed;
    batchFile.textContent = '';
    batchStatus.textContent = r.total ? ('完成：成功 ' + r.succeeded + '，失败 ' + r.failed) : '没有找到可解密的音频文件';
    showToast('批量解密完成：' + r.succeeded + ' 成功，' + r.failed + ' 失败');
  }catch(e){
    batchStatus.textContent = '失败：' + ((e && e.message) || e);
    showToast('批量解密失败');
  }finally{
    batchRunning = false; batchBtn.disabled = false;
    if(unlisten) unlisten();
  }
});

/* ---------- 歌词转换 ---------- */
var lyricInput = document.getElementById('lyricInput'), lyricOutput = document.getElementById('lyricOutput');
var lyricBrowse = document.getElementById('lyricBrowse'), lyricOutputBrowse = document.getElementById('lyricOutputBrowse');
var lyricBtn = document.getElementById('lyricBtn'), lyricStatus = document.getElementById('lyricStatus');
var lyricRunning = false;
function saveLyric(){ try{ localStorage.setItem('lyricIn', lyricInput.value); localStorage.setItem('lyricOut', lyricOutput.value); }catch(e){} }
try{ lyricInput.value = localStorage.getItem('lyricIn') || ''; lyricOutput.value = localStorage.getItem('lyricOut') || ''; }catch(e){}
lyricInput.addEventListener('change', saveLyric); lyricOutput.addEventListener('change', saveLyric);
if(isTauri && tauriDialog){
  lyricBrowse.addEventListener('click', async function(){ var s = await tauriDialog.open({directory:true, multiple:false}); if(s){ lyricInput.value = s; saveLyric(); } });
  lyricOutputBrowse.addEventListener('click', async function(){ var s = await tauriDialog.open({directory:true, multiple:false}); if(s){ lyricOutput.value = s; saveLyric(); } });
}else{ lyricBrowse.disabled = true; lyricOutputBrowse.disabled = true; }
if(isTauri){ invoke('get_kugou_lyrics_dir').then(function(d){ if(d && !lyricInput.value){ lyricInput.value = d; saveLyric(); } }); }
lyricBtn.addEventListener('click', async function(){
  if(!isTauri){ showToast('请使用桌面版'); return; }
  if(lyricRunning) return;
  var id = lyricInput.value.trim(), od = lyricOutput.value.trim();
  if(!id){ showToast('请选择歌词文件夹'); return; }
  if(!od){ od = id; lyricOutput.value = id; saveLyric(); }
  lyricRunning = true; lyricBtn.disabled = true; lyricStatus.textContent = '处理中…';
  try{
    var r = await invoke('batch_decrypt_lyrics', { inputDir: id, outputDir: od });
    lyricStatus.textContent = '完成：' + r.succeeded + ' / ' + r.total + ' 成功' + (r.failed > 0 ? ('，' + r.failed + ' 失败') : '');
    showToast('歌词转换完成：' + r.succeeded + ' 成功，' + r.failed + ' 失败');
  }catch(e){
    lyricStatus.textContent = '失败：' + ((e && e.message) || e);
    showToast('歌词转换失败');
  }
  lyricRunning = false; lyricBtn.disabled = false;
});

/* ---------- 歌曲库 ---------- */
var library = document.getElementById('library'), songCount = document.getElementById('songCount');
var ICON_SONG = PH.music;
async function loadLibrary(){
  if(!isTauri){ library.innerHTML = '<div class="empty">请使用桌面版打开</div>'; songCount.textContent = '0 首'; return; }
  try{
    var data = await invoke('get_songs');
    if(!data.success){
      songCount.textContent = '0 首';
      library.innerHTML = '<div class="empty">' + (data.error || '无法加载歌曲库') + '</div>';
      return;
    }
    songCount.textContent = data.total + ' 首';
    if(!data.songs || !data.songs.length){ library.innerHTML = '<div class="empty">数据库中没有可解密的歌曲</div>'; return; }
    library.innerHTML = '';
    data.songs.forEach(function(s){
      var parts = [];
      if(s.bitrate) parts.push(formatBitrate(s.bitrate));
      if(s.duration_ms) parts.push(formatDuration(s.duration_ms));
      if(s.file_size) parts.push(formatSize(s.file_size));
      var el = document.createElement('div'); el.className = 'song-item';
      el.innerHTML = '<div class="song-icon">' + ICON_SONG + '</div>' +
        '<div class="song-info"><div class="song-name"></div><div class="song-meta"></div></div>' +
        '<div class="badges">' + (s.quality ? '<span class="badge quality">' + s.quality + 'k</span>' : '') + '<span class="badge key">有密钥</span></div>';
      el.querySelector('.song-name').textContent = s.display_name || s.filename || '未知歌曲';
      el.querySelector('.song-meta').textContent = parts.join(' · ');
      library.appendChild(el);
    });
  }catch(e){
    songCount.textContent = '0 首';
    library.innerHTML = '<div class="empty">加载歌曲库失败</div>';
  }
}
loadLibrary();

/* ---- 统一应用 Phosphor 图标 ---- */
(function(){
  var map = { decrypt: PH.upload, batch: PH.squares, lyrics: PH.filetext, library: PH.music };
  Object.keys(map).forEach(function(v){
    var el = document.querySelector('.nav-item[data-view="' + v + '"] svg');
    if(el){ el.outerHTML = map[v]; }
  });
  var dz = document.querySelector('.dz-icon svg'); if(dz){ dz.outerHTML = PH.upload; }
  Array.prototype.forEach.call(document.querySelectorAll('.btn-icon svg'), function(s){ s.outerHTML = PH.folder; });
  Array.prototype.forEach.call(document.querySelectorAll('.btn-primary svg'), function(s){ s.outerHTML = PH.play; });
})();
