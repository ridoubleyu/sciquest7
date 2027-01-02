import '../styles/expedition.css';
import '../styles/expedition-victory.css';
import '../styles/full-width-layout.css';
import { adventureAssets } from '../features/game-engine/assets.js';
import { mountExpedition } from '../features/game-engine/expedition-runtime.js';
import { getLocalStorage, setLocalStorage, removeLocalStorage } from '../utils/storage.js';
import { playSfx, readAudioPreferences, saveAudioPreferences, syncBackgroundMusic } from '../services/audio-service.js';
import { getExpeditionSave, putExpeditionSave, completeExpedition } from '../services/expedition-service.js';
import { getXPOverview, getAdventureProgress } from '../services/progres-service.js';

const characterNames = { boy: 'Explorer Boy', girl: 'Explorer Girl' };
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]);

const createModuleInitialState = (moduleOrder) => {
  const base={worldVersion:2,player:{x:500,y:1240,direction:'down',pose:'idle'},inventory:['Research notebook'],journal:[],discovered:[],quest:'Temui Mentor Raka di Explorer Base Camp.',questStarted:false,questDone:false,matterComplete:false,ecoComplete:false,ecoEvidence:{cleanupKit:false,trashCollected:false,seedlingCollected:false,riverRestored:false},achievements:[],experiment:{temperature:-8,target:25,phase:'padat',heating:false,cooling:false,heatedOnce:false},unlocked:['base','living'],paused:false,panel:'',dialogue:''};
  if(moduleOrder===1)return {...base,player:{x:2580,y:760,direction:'right',pose:'idle'},discovered:['fern','mushroom','pond'],journal:[{title:'Sampel pakis',fact:'Pakis berkembang biak dengan spora.'},{title:'Sampel jamur',fact:'Jamur tidak berklorofil dan menyerap nutrisi.'},{title:'Sampel air kolam',fact:'Air kolam adalah komponen abiotik.'}],quest:'Ambil sampel es, bawa ke meja eksperimen, lalu ubah menjadi cair.',questStarted:true,questDone:true,unlocked:['base','living','matter']};
  if(moduleOrder===2)return {...base,player:{x:500,y:1240,direction:'down',pose:'idle'},quest:'Temui Mentor Raka, ambil kaca pembesar, lalu temukan tiga spesimen.',questStarted:false,questDone:false,unlocked:['base','living']};
  if(moduleOrder===3)return {...base,player:{x:2440,y:1730,direction:'right',pose:'idle'},discovered:['fern','mushroom','pond'],journal:[{title:'Sampel pakis',fact:'Pakis berkembang biak dengan spora.'},{title:'Sampel jamur',fact:'Jamur tidak berklorofil.'},{title:'Sampel air kolam',fact:'Air kolam menjadi lingkungan organisme.'},{title:'Perubahan wujud',fact:'Es mencair setelah menerima energi panas.'}],quest:'Pulihkan sungai: ambil alat, kumpulkan sampah, ambil bibit, lalu pulihkan habitat.',questStarted:true,questDone:true,matterComplete:true,unlocked:['base','living','matter','eco'],experiment:{temperature:25,target:25,phase:'cair',heating:false,cooling:false,heatedOnce:true}};
  return base;
};
const isModuleExpeditionComplete=(snapshot,moduleOrder)=>moduleOrder===1?Boolean(snapshot?.matterComplete):moduleOrder===2?Boolean(snapshot?.questDone&&(snapshot?.discovered||[]).length>=3):moduleOrder===3?Boolean(snapshot?.ecoComplete):false;

export function renderPage({ navigate, state, embedded = false, moduleOrder = 0, missionId = null, onModuleComplete }) {
  let root, runtime, status = {}, active = true, startingGame = false, remoteSave = null, remoteLoaded = false, remoteAvailable = false, remoteTimer = 0, startFresh = false, xpAtStart = null, victoryBusy = false, completionVerified = false, reportSnapshot = null, returningToCamp = false, moduleCompleteSignaled = false, moduleCompletionTimer = 0, victoryTimer = 0;
  let qualityLevel = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 1023.98px)').matches ? 'low' : 'high';
  let hasRenderedHud = false, lastQuestStarted = false, lastDiscoveredIds = new Set();
  const embeddedMode=Boolean(embedded&&[1,2,3].includes(Number(moduleOrder)));
  const embeddedWorldOrder=Number(moduleOrder)||0;
  const userId = String(state?.getState?.().auth?.user?.id || 'guest').replace(/[^a-zA-Z0-9_-]/g, '');
  const characterStorageKey = `sciquest7:expedition:${userId}:character`;
  const saveStorageKey = embeddedMode ? `sciquest7:expedition:${userId}:module:${embeddedWorldOrder}:mission:${Number(missionId)||0}:save` : `sciquest7:expedition:${userId}:save`;
  let selected = getLocalStorage(characterStorageKey, getLocalStorage('sciquest7:player-character', embeddedMode ? 'boy' : null));
  if (!Object.hasOwn(characterNames, selected)) selected = null;
  let saved = getLocalStorage(saveStorageKey, null);
  const remoteLoad = embeddedMode ? Promise.resolve(null) : getExpeditionSave().then((value) => { remoteSave = value; remoteAvailable = true; remoteLoaded = true; }).catch(() => { remoteLoaded = true; });
  if(embeddedMode)remoteLoaded=true;
  const imageFor = (character, pose = 'idle') => adventureAssets.characters[character]?.[pose] || adventureAssets.characters.boy.idle;
  const playerName = () => state?.getState?.().auth?.user?.name || state?.getState?.().auth?.user?.full_name || 'Penjelajah';
  const renderReport = (snapshot = reportSnapshot || status) => {
    reportSnapshot = snapshot;
    const report = root?.querySelector('[data-expedition-report]'); if (!report) return;
    const discovered = (snapshot.discovered || []).filter((id) => ['fern','mushroom','pond'].includes(id));
    const names = { fern:'Sampel pakis', mushroom:'Sampel jamur', pond:'Sampel air kolam' };
    const journal = snapshot.journal || [];
    const achievements = (snapshot.achievements || []).filter((id) => ['forest-researcher','matter-observer','habitat-restorer'].includes(id));
    const achievementNames = { 'forest-researcher':'Peneliti Hutan','matter-observer':'Pengamat Perubahan Wujud','habitat-restorer':'Pemulih Habitat' };
    report.innerHTML = `<div class="sq-report-top"><span>SCIQUEST7 · FIELD ARCHIVE</span><button type="button" data-report-close aria-label="Tutup laporan">×</button></div><p class="sq-expedition-kicker">THE SCIENCE EXPEDITION · FINAL DISCOVERY</p><h1>Your Expedition Report</h1><p class="sq-report-intro">Ini adalah catatan perjalanan dan penemuanmu selama ekspedisi sains.</p><div class="sq-report-overview"><div><small>EXPLORER</small><b>${esc(playerName())}</b></div><div><small>CHARACTER</small><b>${esc(characterNames[snapshot.character || selected] || 'Explorer')}</b></div><div><small>STATUS</small><b>COMPLETED</b></div><div><small>OBJECTIVES</small><b>4 / 4</b></div></div><section class="sq-report-section"><p class="sq-quest-kicker">01 · LIVING KINGDOM</p><h2>Specimen discoveries <small>${discovered.length}/3</small></h2><div class="sq-report-specimens">${discovered.map((id) => {const note=journal.find((entry)=>entry.id===id)?.fact || journal.find((entry)=>entry.title===names[id])?.fact || 'Catatan spesimen tersimpan di jurnal ekspedisi.';return `<article><span>✦</span><div><b>${esc(names[id])}</b><p>${esc(note)}</p></div><strong>FOUND</strong></article>`;}).join('') || '<p>Belum ada spesimen tercatat.</p>'}</div></section><section class="sq-report-section"><p class="sq-quest-kicker">02 · MATTER LABORATORY</p><h2>Matter experiment</h2><p class="sq-report-result">${snapshot.matterComplete ? '✓ Eksperimen berhasil · sampel es berubah dari padat menjadi cair.' : 'Eksperimen belum tercatat selesai.'}</p>${snapshot.matterComplete ? `<p>${esc(journal.find((entry)=>entry.title==='Perubahan wujud')?.fact || 'Sampel es mencair; materi berubah wujud saat menerima energi panas.')}</p><small>Suhu akhir tersimpan: ${Number(snapshot.experiment?.temperature)} °C · wujud ${esc(snapshot.experiment?.phase || 'cair')}</small>` : ''}</section><section class="sq-report-section"><p class="sq-quest-kicker">03 · ECO ADVENTURE</p><h2>River habitat restored</h2><p>Habitat sungai berhasil dipulihkan. Sampah dibersihkan dan vegetasi lokal kembali tumbuh.</p><ul>${[['cleanupKit','Peralatan pemulihan digunakan'],['trashCollected','Sampah sungai dikumpulkan'],['seedlingCollected','Bibit tumbuhan lokal digunakan'],['riverRestored','Lokasi sungai dipulihkan']].filter(([key])=>snapshot.ecoEvidence?.[key] || snapshot.ecoComplete).map(([,text])=>`<li>✓ ${text}</li>`).join('')}</ul></section><section class="sq-report-section"><p class="sq-quest-kicker">04 · FIELD HONORS</p><h2>Expedition achievements</h2><div class="sq-report-achievements">${achievements.map((id)=>`<span>✧ ${esc(achievementNames[id])}</span>`).join('') || '<p>Belum ada achievement tercatat.</p>'}</div><p class="sq-report-note">Achievement ini tercatat di jurnal permainan. Tidak ada badge resmi yang terhubung dengan expedition ini.</p></section><section class="sq-report-section sq-report-xp"><p class="sq-quest-kicker">REWARD LEDGER</p><h2>XP summary</h2><p>XP saat expedition dibuka: <b>${xpAtStart === null ? 'Tidak tersedia' : xpAtStart.toLocaleString('id-ID')}</b></p><p>Total XP akun saat ini dari layanan progress: <b data-report-total-xp>—</b></p><p>Reward XP Expedition: <b>0 XP</b> · belum tersedia sebagai transaksi pada sistem XP.</p><small>Total XP dimuat dari backend. Penyelesaian Expedition ini tidak menambahkan transaksi XP.</small></section><footer class="sq-report-actions"><button class="sq-expedition-primary" data-report-base>Kembali ke Base Camp</button><a class="sq-expedition-primary" href="/tantangan" data-expedition-route>Kembali ke Peta Ekspedisi</a><button class="sq-expedition-secondary" data-report-close>Kembali ke kemenangan</button></footer><p class="sq-report-motto">SCIQUEST7 — THE SCIENCE EXPEDITION · MISSION COMPLETE · FIRST EXPEDITION</p>`;
    report.hidden = false;
    getXPOverview().then((overview)=>{const value=overview?.totalXP??overview?.xp?.totalXP??overview?.summary?.totalXP;const out=report.querySelector('[data-report-total-xp]');if(out)out.textContent=Number.isFinite(Number(value))?Number(value).toLocaleString('id-ID'):'Tidak tersedia';}).catch(()=>{const out=report.querySelector('[data-report-total-xp]');if(out)out.textContent='Tidak tersedia';});
  };
  const openReport = (snapshot) => { window.clearTimeout(victoryTimer); victoryTimer = 0; if(snapshot)reportSnapshot=snapshot; root.querySelector('[data-expedition-stage]').hidden=true;root.querySelector('[data-expedition-menu]').hidden=true;renderReport(); };
  const showVictory = (snapshot, verified, alreadyCompleted = false) => {
    reportSnapshot={...snapshot,character:snapshot.character||selected}; completionVerified=verified;
    const overlay=root.querySelector('[data-expedition-victory]'); if(!overlay)return;
    overlay.querySelector('[data-victory-character]').src=imageFor(reportSnapshot.character,'celebrating');
    overlay.querySelector('[data-victory-verification]').textContent=verified?'Completion tersimpan dan diverifikasi oleh server.':'Completion tersimpan di perangkat; verifikasi server belum tersedia.';
    root.querySelector('[data-expedition-stage]').hidden=false; overlay.hidden=false;
    if(!alreadyCompleted){playSfx('mission-complete');window.clearTimeout(victoryTimer);victoryTimer=window.setTimeout(()=>{if(active&&overlay&&!overlay.hidden)openReport(reportSnapshot);},4200);}else openReport(reportSnapshot);
  };
  const completeRun = async (snapshot) => {
    if(victoryBusy||returningToCamp)return; victoryBusy=true;
    const full={...snapshot,character:snapshot.character||selected};
    saved={state:full,savedAt:Date.now()};setLocalStorage(saveStorageKey,saved);
    let verified=false,alreadyCompleted=Boolean(remoteSave?.completedAt);
    try { if(remoteAvailable){remoteSave=await putExpeditionSave(full);const result=await completeExpedition();verified=Boolean(result?.verified);alreadyCompleted=alreadyCompleted||Boolean(result?.alreadyCompleted);if(remoteSave)remoteSave={...remoteSave,completedAt:result?.completedAt};} } catch { verified=false; }
    showVictory(full,verified,alreadyCompleted); victoryBusy=false;
  };
  const renderPanel = () => {
    const panel = root?.querySelector('[data-expedition-panel]'); if (!panel) return;
    const kind = status.panel || '';
    if (!kind) { panel.hidden = true; panel.innerHTML = ''; return; }
    panel.hidden = false;
    if (kind === 'inventory') panel.innerHTML = `<h2>Inventory Ekspedisi</h2><p>Peralatan dan sampel yang dibawa.</p><div class="sq-expedition-items">${(status.inventory || []).map((item) => `<article>◈ <span>${esc(item)}</span></article>`).join('') || '<p>Inventory masih kosong.</p>'}</div>`;
    else if (kind === 'journal') panel.innerHTML = `<h2>Field Journal</h2><p>${esc(status.quest || '')}</p><h3>Temuan</h3>${(status.journal || []).map((entry) => `<article><b>${esc(entry.title)}</b><p>${esc(entry.fact)}</p></article>`).join('') || '<p>Belum ada catatan. Temui mentor di base camp.</p>'}<h3>Pencapaian ekspedisi</h3>${(status.achievements||[]).map((id)=>`<article>✦ ${esc(({ 'forest-researcher':'Peneliti Hutan','matter-observer':'Pengamat Perubahan Wujud','habitat-restorer':'Pemulih Habitat' })[id]||id)}</article>`).join('')||'<p>Belum ada pencapaian.</p>'}`;
    else if (kind === 'map') panel.innerHTML = `<h2>Peta Ekspedisi</h2><p>Jelajahi jalur yang sudah terbuka.</p><ol>${['Explorer Base Camp','Living Kingdom','Matter Laboratory','Eco Adventure'].map((label, i) => `<li class="${(status.unlocked || []).includes(['base','living','matter','eco'][i]) ? 'is-open' : 'is-locked'}">${label} · ${(status.unlocked || []).includes(['base','living','matter','eco'][i]) ? 'Terbuka' : 'Terkunci'}</li>`).join('')}</ol>`;
    else if (kind === 'experiment') panel.innerHTML = `<h2>Eksperimen perubahan wujud</h2><p>Bawa es ke meja. Atur target suhu, gunakan pemanas atau pendingin, lalu amati perubahan partikel di dunia.</p><label class="sq-expedition-temp-control">Target suhu <input data-exp-temp type="range" min="-10" max="110" step="1" value="${Math.round(status.experiment?.target ?? 25)}"><span><b data-exp-temp-value>${Math.round(status.experiment?.target ?? 25)}</b> °C</span></label><p>Suhu sampel: <b>${Math.round(status.experiment?.temperature ?? -8)} °C</b> · Wujud: <b>${esc(status.experiment?.phase || 'padat')}</b></p><button data-expedition-action="heater">${status.experiment?.heating ? 'Matikan pemanas' : 'Nyalakan pemanas'}</button><button data-expedition-action="cooler">${status.experiment?.cooling ? 'Matikan pendingin' : 'Nyalakan pendingin'}</button><button class="sq-expedition-secondary" data-expedition-action="close-panel">Kembali ke dunia</button>`;
    else if (kind === 'help') {
      const inventory = new Set(status.inventory || []);
      const discovered = new Set(status.discovered || []);
      const steps = [
        { title: 'Mulai quest dan ambil kaca pembesar', done: Boolean(status.questStarted && inventory.has('Kaca pembesar')), detail: 'Temui Mentor Raka di Base Camp, lalu ambil Kaca Pembesar dari meja peralatan.' },
        { title: 'Temukan tiga spesimen', done: discovered.size >= 3, detail: 'Cari pakis, jamur, dan sampel air kolam di Living Kingdom.' },
        { title: 'Cairkan sampel es', done: Boolean(status.matterComplete), detail: 'Ambil sampel es, buka Meja Eksperimen, atur target minimal 0°C, lalu nyalakan pemanas.' },
        { title: 'Pulihkan habitat sungai', done: Boolean(status.ecoComplete), detail: 'Ambil peralatan pemulihan, kumpulkan sampah dan bibit lokal, lalu gunakan semuanya di lokasi sungai.' },
      ];
      panel.innerHTML = `<div class="sq-expedition-help-head"><p class="sq-expedition-kicker">FIELD GUIDE · THE SCIENCE EXPEDITION</p><h2>Panduan bermain</h2><p>Ikuti misi berurutan. Dekati objek sampai nama interaksi muncul di bagian bawah layar, lalu tekan tombol interaksi.</p></div><ol class="sq-expedition-help-steps">${steps.map((step, index) => `<li class="${step.done ? 'is-done' : ''}"><span>${step.done ? '✓' : String(index + 1).padStart(2, '0')}</span><div><b>${esc(step.title)}</b><p>${esc(step.detail)}</p></div><strong>${step.done ? 'SELESAI' : 'TARGET'}</strong></li>`).join('')}</ol><div class="sq-expedition-help-controls"><b>Kontrol cepat</b><p><strong>WASD / ↑ ↓ ← →</strong> bergerak · <strong>E / Spasi</strong> interaksi</p><p><strong>I</strong> Inventory · <strong>J</strong> Journal · <strong>M</strong> Peta · <strong>Esc</strong> jeda / tutup panel</p><p>Di HP: gunakan joystick di kiri dan tombol INTERAKSI di kanan.</p></div><button class="sq-expedition-secondary" type="button" data-expedition-action="close-panel">Tutup panduan</button>`;
    }
    else if (kind === 'paused') panel.innerHTML = `<h2>Ekspedisi dijeda</h2><button data-expedition-action="resume">Lanjutkan</button><a href="/tantangan" data-expedition-route>Kembali ke peta misi</a>`;
  };
  const updateHud = (next) => {
    if (hasRenderedHud) {
      if (next.questStarted && !lastQuestStarted) playSfx('button-click');
      else if ((next.discovered || []).some((id) => !lastDiscoveredIds.has(id))) playSfx('correct-answer');
    }
    hasRenderedHud = true;
    lastQuestStarted = Boolean(next.questStarted);
    lastDiscoveredIds = new Set(next.discovered || []);
    status = next;
    const region = root?.querySelector('[data-region]'); if (region) region.textContent = next.region?.name || 'Explorer Base Camp';
    const quest = root?.querySelector('[data-quest]'); if (quest) quest.textContent = next.quest || 'Temui mentor di base camp.';
    const count = root?.querySelector('[data-inventory-count]'); if (count) count.textContent = String(next.inventory?.length || 0);
    const prompt = root?.querySelector('[data-dialogue]'); if (prompt) { prompt.hidden = !next.dialogue; prompt.textContent = next.dialogue || ''; }
    const avatar = root?.querySelector('[data-player-portrait]'); if (avatar) avatar.src = imageFor(next.character, next.player?.pose || 'idle');
    const reportButton=root?.querySelector('[data-open-report]');if(reportButton)reportButton.hidden=!next.ecoComplete;
    renderPanel();
    if(embeddedMode&&!moduleCompleteSignaled&&isModuleExpeditionComplete(next,embeddedWorldOrder)){
      moduleCompleteSignaled=true;
      moduleCompletionTimer=window.setTimeout(()=>{if(active)onModuleComplete?.({...next,character:selected});},1600);
    }
  };
  const startGame = async () => {
    if (!selected || runtime || startingGame || !active) return;
    startingGame = true;
    const startButton = root?.querySelector('[data-expedition-start]');
    const statusLine = root?.querySelector('[data-expedition-status]');
    if (startButton) { startButton.disabled = true; startButton.textContent = 'Menyiapkan ekspedisi…'; }
    if (statusLine) statusLine.textContent = 'Memulihkan save dan menyiapkan dunia permainan.';
    try {
      await remoteLoad;
      if (!active || runtime) return;
      const localSavedAt = Number(saved?.savedAt);
      const remoteSavedAt = Date.parse(remoteSave?.updatedAt || '');
      const localIsNewer = !startFresh && Boolean(saved?.state) && (!remoteSave?.state || (Number.isFinite(localSavedAt) && Number.isFinite(remoteSavedAt) && localSavedAt > remoteSavedAt));
      const initialState = embeddedMode
        ? (!startFresh && saved?.state ? saved.state : createModuleInitialState(embeddedWorldOrder))
        : startFresh ? null : localIsNewer ? saved.state : remoteSave?.state || saved?.state || null;
      if (localIsNewer && remoteAvailable) {
        try { const synchronized = await putExpeditionSave(initialState); if (synchronized) remoteSave = synchronized; }
        catch { remoteAvailable = false; }
      }
      if (!active || runtime) return;
      setLocalStorage(characterStorageKey, selected);
      // Reveal the stage before mounting so the canvas receives its real viewport size.
      const launchMenu = root?.querySelector('[data-expedition-menu]');
      const launchStage = root?.querySelector('[data-expedition-stage]');
      if (launchMenu) launchMenu.hidden = true;
      if (launchStage) launchStage.hidden = false;
      const gameCanvas = root?.querySelector('canvas');
      if (!gameCanvas) throw new Error('Area permainan tidak ditemukan. Muat ulang halaman lalu coba lagi.');
      const nextRuntime = mountExpedition(gameCanvas, {
        character: selected,
        characterAssets: adventureAssets.characters[selected],
        initialState,
        backgrounds: {
          living: adventureAssets.missions.forestExplorer,
          garden: adventureAssets.missions.classificationGarden,
          matter: adventureAssets.missions.matterExperiment,
          molecular: adventureAssets.missions.molecularPuzzle,
          eco: adventureAssets.missions.ecosystemBuilder,
          restoration: adventureAssets.missions.saveEcosystem,
        },
        save: (nextState) => {
          const playerState = { ...nextState, character: selected };
          saved = { state: playerState, savedAt: Date.now() };
          setLocalStorage(saveStorageKey, saved);
          if (remoteAvailable) {
            window.clearTimeout(remoteTimer);
            remoteTimer = window.setTimeout(() => {
              putExpeditionSave(playerState).then((result) => { if (result) remoteSave = result; }).catch(() => { remoteAvailable = false; });
            }, 1600);
          }
        },
        onUpdate: updateHud,
        onComplete: embeddedMode ? () => {} : completeRun,
      });
      runtime = nextRuntime;
      qualityLevel = runtime.setQuality?.(qualityLevel) || qualityLevel;
      root.querySelectorAll('[data-expedition-quality]').forEach((button) => { button.textContent = qualityLevel === 'high' ? 'Kualitas: HIGH' : 'Kualitas: LOW'; });
      const audioEnabled = readAudioPreferences().bgmEnabled || readAudioPreferences().sfxEnabled;
      root.querySelectorAll('[data-expedition-audio]').forEach((button) => { button.textContent = audioEnabled ? 'Suara: ON' : 'Suara: OFF'; button.setAttribute('aria-pressed', String(audioEnabled)); });
      root.querySelector('[data-expedition-menu]').hidden = true;
      root.querySelector('[data-expedition-stage]').hidden = false;
      if (statusLine) statusLine.textContent = 'Dunia siap. Dekati objek dan tekan E atau INTERAKSI.';
      try { gameCanvas.focus({ preventScroll: true }); } catch { gameCanvas.focus?.(); }
    } catch (error) {
      console.error('[SciQuest7 Expedition] Gagal memulai permainan:', error);
      if (active && !runtime) {
        if (statusLine) statusLine.textContent = error?.message || 'Permainan belum dapat dimulai. Coba kembali.';
        if (root?.querySelector('[data-expedition-menu]')) root.querySelector('[data-expedition-menu]').hidden = false;
        if (root?.querySelector('[data-expedition-stage]')) root.querySelector('[data-expedition-stage]').hidden = true;
      }
    } finally {
      startingGame = false;
      if (active && !runtime && startButton) {
        startButton.disabled = !selected;
        startButton.textContent = (saved?.state || remoteSave?.state) ? 'Lanjutkan ekspedisi' : 'Mulai petualangan';
      }
    }
  };
  return {
    html: '<div data-sq-expedition></div>',
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-expedition]'); if (!root) return;
      root.innerHTML = `<main class="sq-expedition-app sq-route-motion-target"><section class="sq-expedition-menu" data-expedition-menu><div class="sq-expedition-brand">SCIQUEST7 <span>THE SCIENCE EXPEDITION</span></div><p class="sq-expedition-kicker">Satu petualangan sains yang berkelanjutan</p><h1>${saved ? 'Lanjutkan petualangan' : 'Mulai ekspedisi'}</h1><p>Pilih penjelajah lalu mulai ekspedisi dunia terbuka 3D. Kamu akan menjelajah, mengumpulkan bukti, melakukan eksperimen, dan memulihkan habitat.</p><section class="sq-expedition-guide" aria-labelledby="sq-expedition-guide-title"><div class="sq-expedition-guide-heading"><p class="sq-expedition-guide-label">PANDUAN SINGKAT · OPEN-WORLD EXPLORATION</p><h2 id="sq-expedition-guide-title">Empat lokasi, satu misi pemulihan.</h2><p>Ikuti misi berurutan. Dekati karakter atau objek sampai petunjuk interaksi muncul, lalu tekan tombol interaksi.</p></div><div class="sq-expedition-guide-grid"><article><span>01 · BASE CAMP</span><b>1. Mulai dari Base Camp</b><p>Dekati Mentor Raka lalu tekan E / INTERAKSI. Setelah quest dimulai, ambil Kaca Pembesar di meja peralatan.</p></article><article><span>02 · LIVING KINGDOM</span><b>2. Cari tiga spesimen</b><p>Bawa kaca pembesar. Dekati pakis, jamur, dan sampel air kolam, lalu tekan E / INTERAKSI untuk mencatat semuanya.</p></article><article><span>03 · MATTER LAB</span><b>3. Cairkan sampel es</b><p>Ambil Sampel Es, bawa ke Meja Eksperimen, atur target minimal 0°C, lalu nyalakan pemanas sampai wujud berubah menjadi cair.</p></article><article><span>04 · ECO ADVENTURE</span><b>4. Pulihkan habitat sungai</b><p>Ambil Peralatan Pemulihan, kumpulkan Sampah Sungai dan Bibit Tumbuhan Lokal. Dekati lokasi pemulihan sungai lalu tekan INTERAKSI.</p></article></div><div class="sq-expedition-guide-controls"><b>Kontrol</b><span><b>PC:</b> WASD atau tombol panah = bergerak · E / Spasi = interaksi · I = Inventory · J = Journal · M = Peta · Esc = jeda atau tutup panel.</span><span><b>HP:</b> geser joystick kiri untuk bergerak · ketuk INTERAKSI saat dekat objek · gunakan tombol Bag, Journal, Peta, dan Panduan.</span></div><p class="sq-expedition-guide-note">Mode jelajah bebas menyimpan progress dan achievement game. XP dan bintang misi bab diperoleh melalui kuis penjaga zona pada Peta Ekspedisi.</p></section><div class="sq-expedition-character-select">${Object.entries(characterNames).map(([id, name]) => `<button class="sq-expedition-character${selected === id ? ' is-selected' : ''}" data-character="${id}" aria-pressed="${selected === id}"><img src="${imageFor(id, id === 'girl' ? 'portrait' : 'idle')}" alt=""><b>${name}</b></button>`).join('')}</div><button class="sq-expedition-primary" data-expedition-start ${selected ? '' : 'disabled'}>${saved ? 'Lanjutkan ekspedisi' : 'Mulai petualangan'}</button><p class="sq-expedition-status" data-expedition-status role="status" aria-live="polite"></p>${saved ? `<button class="sq-expedition-new" data-expedition-new ${remoteLoaded ? '' : 'disabled'}>Mulai ekspedisi baru</button>` : ''}<button class="sq-expedition-new" data-menu-report hidden>Lihat Laporan Ekspedisi</button><a href="/tantangan" data-expedition-route>Kembali ke Peta Ekspedisi</a></section><section class="sq-expedition-stage" data-expedition-stage hidden><header class="sq-expedition-hud"><a href="/tantangan" data-expedition-route aria-label="Kembali ke peta">←</a><div><small>WILAYAH</small><b data-region>Explorer Base Camp</b></div><div class="sq-expedition-player-id"><img data-player-portrait src="${selected ? imageFor(selected) : ''}" alt=""><span>${selected ? characterNames[selected] : 'Penjelajah'}</span></div><button data-expedition-action="inventory">Inventory <b data-inventory-count>0</b></button><button data-expedition-action="journal">Journal</button><button data-expedition-action="map">Peta</button><button data-expedition-action="help" aria-label="Buka panduan bermain">Panduan</button><button type="button" data-expedition-quality aria-label="Ganti kualitas grafis">Kualitas: ${qualityLevel.toUpperCase()}</button><button type="button" data-expedition-audio aria-pressed="${readAudioPreferences().bgmEnabled || readAudioPreferences().sfxEnabled}">Suara: ${(readAudioPreferences().bgmEnabled || readAudioPreferences().sfxEnabled) ? 'ON' : 'OFF'}</button><button data-open-report hidden>Laporan</button><button data-expedition-action="pause" aria-label="Jeda">Ⅱ</button></header><div class="sq-expedition-quest"><small>OBJECTIVE</small><b data-quest>Temui mentor di base camp.</b></div><canvas tabindex="0" aria-label="Dunia petualangan 3D SciQuest7. Gunakan WASD atau tombol panah untuk bergerak, tarik mouse atau layar untuk memutar kamera, dan tekan E untuk berinteraksi."></canvas><div class="sq-expedition-joystick" data-expedition-joystick aria-hidden="true"><span><i class="sq-expedition-joystick-thumb" data-expedition-joystick-thumb></i></span></div><div class="sq-expedition-dialogue" data-dialogue hidden></div><aside class="sq-expedition-panel" data-expedition-panel hidden></aside><div class="sq-expedition-touch"><span>Gerakkan joystick di kiri · dekati objek dan tekan E</span><button data-expedition-action="interact">INTERAKSI</button><div class="sq-expedition-mobile-shortcuts"><button data-expedition-action="inventory">Bag</button><button data-expedition-action="journal">Journal</button><button data-expedition-action="map">Peta</button><button data-expedition-action="help">Panduan</button><button data-expedition-action="pause">Jeda</button><button type="button" data-expedition-quality>Kualitas: ${qualityLevel.toUpperCase()}</button><button type="button" data-expedition-audio aria-pressed="${readAudioPreferences().bgmEnabled || readAudioPreferences().sfxEnabled}">Suara: ${(readAudioPreferences().bgmEnabled || readAudioPreferences().sfxEnabled) ? 'ON' : 'OFF'}</button></div></div><section class="sq-expedition-victory" data-expedition-victory hidden><div class="sq-victory-confetti" aria-hidden="true">✦　✧　✦　✧　✦</div><div class="sq-victory-card"><div class="sq-victory-landscape"><span>THE RIVER BREATHES AGAIN</span><i></i><i></i><i></i></div><img data-victory-character alt="Explorer celebrating"><p class="sq-expedition-kicker">SCIQUEST7 — THE SCIENCE EXPEDITION</p><h1>EXPEDITION<br>COMPLETED!</h1><h2>Kamu berhasil menyelesaikan The Science Expedition!</h2><p>Perjalananmu membawa banyak penemuan. Kamu telah menjelajahi alam, melakukan eksperimen, mengenali berbagai organisme, dan membantu memulihkan habitat sungai. Setiap langkahmu membuktikan bahwa sains dapat ditemukan di sekitar kita.</p><small data-victory-verification></small><div class="sq-victory-actions"><button class="sq-expedition-primary" data-victory-base>Kembali ke Base Camp</button><a class="sq-expedition-primary" href="/tantangan" data-expedition-route>Lihat Adventure Map</a><button class="sq-expedition-secondary" data-victory-report>Lihat Laporan Ekspedisi</button><p>MISSION COMPLETE · FIRST EXPEDITION</p></div></div></section></section><section class="sq-expedition-report" data-expedition-report hidden></section></main>`;
      if(!embeddedMode){
        const menu=root.querySelector('[data-expedition-menu]'),readyMenu=menu?.innerHTML||'';
        if(menu){
          menu.innerHTML='<div class="sq-expedition-gate" role="status"><span>◌</span><p class="sq-quest-kicker">MEMERIKSA AKSES EKSPEDISI</p><h2>Menyiapkan peta perjalanan…</h2><p>Progres tantangan setiap subbab sedang diperiksa.</p></div>';
          getAdventureProgress().then((progress)=>{
            if(!active||!menu.isConnected)return;
            if(progress?.expeditionAccess?.unlocked===true){menu.innerHTML=readyMenu;return;}
            const access=progress?.expeditionAccess||{},done=Number(access.completedSubchapters||0),total=Number(access.totalSubchapters||0),missing=Number(access.missingChallengeSubchapters||0);
            menu.innerHTML=`<div class="sq-expedition-gate is-locked"><span>🔒</span><p class="sq-quest-kicker">EXPEDITION GAME · LOCKED</p><h2>Jelajahi semua subbab terlebih dahulu.</h2><p>Game petualangan 3D akan terbuka setelah minimal satu tantangan di setiap subbab pada ketiga dunia berhasil diselesaikan.</p><div class="sq-expedition-gate-progress"><i style="width:${Number(access.progressPercentage||0)}%"></i></div><b>${done}/${total} subbab selesai</b>${missing?`<small>${missing} subbab belum memiliki tantangan terpublikasi.</small>`:''}<a href="/tantangan" data-expedition-route class="sq-expedition-primary">Kembali ke Peta Tantangan</a></div>`;
          }).catch(()=>{
            if(!active||!menu.isConnected)return;
            menu.innerHTML='<div class="sq-expedition-gate is-locked" role="alert"><span>!</span><p class="sq-quest-kicker">AKSES BELUM DAPAT DIVERIFIKASI</p><h2>Progres belum berhasil dimuat.</h2><p>Hubungkan ke server lalu buka kembali game dari Peta Tantangan.</p><a href="/tantangan" data-expedition-route class="sq-expedition-primary">Kembali ke Peta Tantangan</a></div>';
          });
        }
      }
      if (!embeddedMode) {
      const xpChip=document.createElement('div');xpChip.className='sq-expedition-xp';xpChip.innerHTML='<small>XP AKUN</small><b>…</b>';root.querySelector('.sq-expedition-hud')?.insertBefore(xpChip,root.querySelector('[data-expedition-action="inventory"]'));getXPOverview().then((overview)=>{const value=overview?.totalXP??overview?.xp?.totalXP??overview?.summary?.totalXP;xpAtStart=Number.isFinite(Number(value))?Number(value):null;xpChip.querySelector('b').textContent=xpAtStart===null?'—':xpAtStart.toLocaleString('id-ID');}).catch(()=>{xpChip.querySelector('b').textContent='—';});
      }

      const onClick = (event) => {
        const route = event.target.closest('[data-expedition-route]'); if (route) { event.preventDefault(); runtime?.dispose(); runtime=null; navigate?.(route.getAttribute('href')); return; }
        const qualityControl = event.target.closest('[data-expedition-quality]');
        if (qualityControl) {
          qualityLevel = runtime?.setQuality(qualityLevel === 'high' ? 'low' : 'high') || (qualityLevel === 'high' ? 'low' : 'high');
          root.querySelectorAll('[data-expedition-quality]').forEach((button) => {
            button.textContent = qualityLevel === 'high' ? 'Kualitas: HIGH' : 'Kualitas: LOW';
            button.setAttribute('aria-label', qualityLevel === 'high' ? 'Kualitas grafis tinggi, tekan untuk rendah' : 'Kualitas grafis rendah, tekan untuk tinggi');
          });
          return;
        }
        const audioControl = event.target.closest('[data-expedition-audio]');
        if (audioControl) {
          const preferences = readAudioPreferences();
          const enabled = !(preferences.bgmEnabled || preferences.sfxEnabled);
          saveAudioPreferences({ bgmEnabled: enabled, sfxEnabled: enabled });
          syncBackgroundMusic().catch(() => {});
          root.querySelectorAll('[data-expedition-audio]').forEach((button) => {
            button.textContent = enabled ? 'Suara: ON' : 'Suara: OFF';
            button.setAttribute('aria-pressed', String(enabled));
          });
          return;
        }
        if(event.target.closest('[data-victory-report]')){root.querySelector('[data-expedition-victory]').hidden=true;openReport(reportSnapshot);return;}
        if(event.target.closest('[data-menu-report]')){openReport(reportSnapshot);return;}
        if(event.target.closest('[data-report-close]')){root.querySelector('[data-expedition-report]').hidden=true;if(runtime){root.querySelector('[data-expedition-stage]').hidden=false;if(completionVerified&&!returningToCamp)root.querySelector('[data-expedition-victory]').hidden=false;}else root.querySelector('[data-expedition-menu]').hidden=false;return;}
        if(event.target.closest('[data-open-report]')){openReport(reportSnapshot);return;}
        if(event.target.closest('[data-victory-base],[data-report-base]')){returningToCamp=true;root.querySelector('[data-expedition-report]').hidden=true;root.querySelector('[data-expedition-victory]').hidden=true;if(runtime){root.querySelector('[data-expedition-stage]').hidden=false;runtime.returnToBaseCamp();}else{root.querySelector('[data-expedition-menu]').hidden=true;startGame().then(()=>window.setTimeout(()=>runtime?.returnToBaseCamp(),80));}return;}
        const character = event.target.closest('[data-character]'); if (character) { selected = character.dataset.character; playSfx('button-click'); root.querySelectorAll('[data-character]').forEach((button) => { const current = button.dataset.character === selected; button.classList.toggle('is-selected', current); button.setAttribute('aria-pressed', String(current)); }); root.querySelector('[data-expedition-start]').disabled = false; root.querySelector('[data-player-portrait]')?.setAttribute('src', imageFor(selected)); return; }
        if (event.target.closest('[data-expedition-start]')) { startGame(); return; }
        if (event.target.closest('[data-expedition-new]')) { const resetButton=event.target.closest('[data-expedition-new]'); if(resetButton.disabled || remoteSave?.completedAt) return; if (!window.confirm('Mulai ekspedisi baru? Save ekspedisi saat ini pada akun ini akan diganti.')) return; runtime?.dispose(); runtime=null; saved=null; remoteSave=null; startFresh=true; returningToCamp=false; completionVerified=false; reportSnapshot=null; victoryBusy=false; removeLocalStorage(saveStorageKey); root.querySelector('[data-expedition-menu] h1').textContent='Mulai ekspedisi'; root.querySelector('[data-expedition-start]').textContent='Mulai petualangan'; event.target.closest('[data-expedition-new]').remove(); return; }
      };
      const onInput = (event) => { if(event.target.matches('[data-exp-temp]')){runtime?.setTemperature(event.target.value);const output=root.querySelector('[data-exp-temp-value]');if(output)output.textContent=event.target.value;} };
      root.addEventListener('click', onClick);
      root.addEventListener('input', onInput);
      remoteLoad.then(() => {
        if (!active || !root || embeddedMode) return;
        if(saved?.state?.ecoComplete){reportSnapshot=saved.state;root.querySelector('[data-menu-report]').hidden=false;}
        if (!remoteSave?.state) {
          const localReset = root.querySelector('[data-expedition-new]');
          if (localReset) localReset.disabled = false;
          return;
        }
        if(remoteSave.state.ecoComplete){reportSnapshot={...remoteSave.state,character:remoteSave.state.character||selected};root.querySelector('[data-menu-report]').hidden=false;}
        if(!selected&&Object.hasOwn(characterNames,remoteSave.state.character))selected=remoteSave.state.character;
        if(selected){setLocalStorage(characterStorageKey,selected);root.querySelectorAll('[data-character]').forEach((button)=>{const current=button.dataset.character===selected;button.classList.toggle('is-selected',current);button.setAttribute('aria-pressed',String(current));});root.querySelector('[data-expedition-start]').disabled=false;root.querySelector('[data-player-portrait]')?.setAttribute('src',imageFor(selected));}
        root.querySelector('[data-expedition-start]').textContent='Lanjutkan ekspedisi';root.querySelector('[data-expedition-menu] h1').textContent='Lanjutkan petualangan';
        if (remoteSave.completedAt) {
          root.querySelector('[data-expedition-new]')?.remove();
        } else if (!root.querySelector('[data-expedition-new]')) {
          const fresh=document.createElement('button');
          fresh.className='sq-expedition-new';
          fresh.dataset.expeditionNew='';
          fresh.textContent='Mulai ekspedisi baru';
          root.querySelector('[data-expedition-start]').insertAdjacentElement('afterend',fresh);
        } else {
          root.querySelector('[data-expedition-new]').disabled = false;
        }
      }).catch(() => {});
      return () => { active = false; window.clearTimeout(moduleCompletionTimer); window.clearTimeout(victoryTimer); root?.removeEventListener('click', onClick); root?.removeEventListener('input',onInput); runtime?.dispose(); if(remoteAvailable&&saved?.state)putExpeditionSave(saved.state).catch(()=>{}); window.clearTimeout(remoteTimer); }
    },
  };
}
