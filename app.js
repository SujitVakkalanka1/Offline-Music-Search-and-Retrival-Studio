// CO3: JavaScript logic (variables, functions, arrays, objects).
// CO4: DOM manipulation + events (getElementById, addEventListener, classList, etc.).
// CO4 (Fetch/API usage): Not used here; this project is intentionally offline and runs fully on-device.

// CO4: DOM access (root element + theme toggle controls).
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');
const themeLabel  = document.getElementById('themeLabel');


// CO4: Browser storage (localStorage) for saving UI state (theme).
const savedTheme = localStorage.getItem('omsr-theme') || 'dark';
html.setAttribute('data-theme', savedTheme);
applyThemeUI(savedTheme);

// CO4: Events (click) + DOM manipulation (setAttribute/textContent).
themeToggle.addEventListener('click', function () {
  
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('omsr-theme', next);
  applyThemeUI(next);
});

// CO3: Function for UI updates.
function applyThemeUI(theme) {
  
  if (theme === 'light') {
    themeIcon.textContent  = '☽';
    themeLabel.textContent = 'Dark Mode';
  } else {
    themeIcon.textContent  = '☀';
    themeLabel.textContent = 'Light Mode';
  }
}


// CO4: DOM manipulation to show/hide pages (login vs player).
const loginPage  = document.getElementById('loginPage');
const playerPage = document.getElementById('playerPage');
const logoutBtn  = document.getElementById('logoutBtn');

function showLogin() {
  
  loginPage.style.display  = 'flex';
  playerPage.style.display = 'none';
  logoutBtn.style.display  = 'none';
  loginPage.classList.add('page-fade-in');
}

function showPlayer() {
  
  loginPage.style.display  = 'none';
  playerPage.style.display = 'flex';
  logoutBtn.style.display  = 'flex';
  playerPage.classList.add('page-fade-in');
}


// CO4: sessionStorage used for a simple "logged in" session flag.
if (sessionStorage.getItem('omsr-auth') === 'true') {
  showPlayer();
} else {
  showLogin();
}

logoutBtn.addEventListener('click', function () {
  
  sessionStorage.removeItem('omsr-auth');
  showLogin();
});



// CO3: Basic JS logic (constants + comparisons) for demo login.
const VALID_USER = 'admin';
const VALID_PASS = 'hpomrs2024';

const usernameInput = document.getElementById('usernameInput');
const passwordInput = document.getElementById('passwordInput');
const rememberMe    = document.getElementById('rememberMe');
const signInBtn     = document.getElementById('signInBtn');
const errorMsg      = document.getElementById('errorMsg');
const togglePw      = document.getElementById('togglePw');


// CO4: localStorage used for "Remember me" behavior.
const rememberedUser = localStorage.getItem('omsr-remember-user');
if (rememberedUser) {
  usernameInput.value = rememberedUser;
  rememberMe.checked  = true;
}

// CO4: Events + DOM manipulation (toggle input type + button label).
togglePw.addEventListener('click', function () {
  
  if (passwordInput.type === 'password') {
    passwordInput.type    = 'text';
    togglePw.textContent  = '🙈';
  } else {
    passwordInput.type    = 'password';
    togglePw.textContent  = '👁';
  }
});

function showError(msg) {
  errorMsg.textContent   = msg;
  errorMsg.style.display = 'block';
}

function clearError() {
  errorMsg.style.display = 'none';
  errorMsg.textContent   = '';
}

// CO3: Function with validation logic; CO4: updates DOM + storage based on input.
function attemptLogin() {
  clearError();

  const user = usernameInput.value.trim();
  const pass = passwordInput.value;

  
  if (!user) { showError('Please enter your username.'); usernameInput.focus(); return; }
  if (!pass) { showError('Please enter your password.'); passwordInput.focus(); return; }

  
  if (user !== VALID_USER || pass !== VALID_PASS) {
    showError('Invalid username or password. Use the demo credentials below.');
    passwordInput.value = '';
    passwordInput.focus();
    return;
  }

  
  if (rememberMe.checked) {
    localStorage.setItem('omsr-remember-user', user);
  } else {
    localStorage.removeItem('omsr-remember-user');
  }

  sessionStorage.setItem('omsr-auth', 'true');

  signInBtn.textContent = 'Signing in…';
  signInBtn.disabled    = true;

  
  setTimeout(function () {
    signInBtn.textContent = 'Sign In';
    signInBtn.disabled    = false;
    showPlayer();
  }, 400);
}


signInBtn.addEventListener('click', attemptLogin);
usernameInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') attemptLogin(); });
passwordInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') attemptLogin(); });


// CO4: DOM access for music player controls + playlist UI.
const fileInput    = document.getElementById('fileInput');
const songList     = document.getElementById('songList');
const songCount    = document.getElementById('songCount');
const emptyState   = document.getElementById('emptyState');
const coverArt     = document.getElementById('coverArt');
const songName     = document.getElementById('songName');
const songArtist   = document.getElementById('songArtist');
const audio        = document.getElementById('audioPlayer');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn      = document.getElementById('prevBtn');
const nextBtn      = document.getElementById('nextBtn');
const seekSlider   = document.getElementById('seekSlider');
const currentTime  = document.getElementById('currentTime');
const durationEl   = document.getElementById('duration');
const volumeSlider = document.getElementById('volumeSlider');
const volumeLabel  = document.getElementById('volumeLabel');
const volumeIcon   = document.getElementById('volumeIcon');

// CO3: Array of objects (each song has {name, url, ext}) to store playlist state.
let songs        = [];
let currentIndex = -1;
let isPlaying    = false;

// CO4: Event handling (file input change) + JS array/object usage.
fileInput.addEventListener('change', function () {
  
  Array.from(this.files).forEach(function (file) {
    const url  = URL.createObjectURL(file);
    const name = file.name.replace(/\.[^/.]+$/, '');
    const ext  = file.name.split('.').pop().toUpperCase();
    songs.push({ name, url, ext });
    addSongToList(name, ext, songs.length - 1);
  });
  updateSongCount();
  updateEmptyState();
  if (currentIndex === -1 && songs.length > 0) loadSong(0);
  
  this.value = '';
});

// CO4: DOM manipulation (createElement/innerHTML/dataset) to render songs.
function addSongToList(name, ext, index) {
  
  const es = document.getElementById('emptyState');
  if (es) es.remove();

  const li = document.createElement('li');
  li.className     = 'song-item';
  li.dataset.index = index;
  li.innerHTML = `
    <span class="song-num">${index + 1}</span>
    <span class="playing-dot"></span>
    <div class="song-item-info">
      <div class="song-item-name" title="${escHtml(name)}">${escHtml(name)}</div>
      <div class="song-item-ext">${ext}</div>
    </div>
    <button class="delete-btn" title="Remove song">✕</button>`;
  li.addEventListener('click', function (e) {
    
    if (e.target.classList.contains('delete-btn')) return;
    const i = parseInt(this.dataset.index);
    if (i === currentIndex) { togglePlayPause(); }
    else { loadSong(i); playAudio(); }
  });

  li.querySelector('.delete-btn').addEventListener('click', function (e) {
    e.stopPropagation();
    const i = parseInt(li.dataset.index);
    
    songs.splice(i, 1);
    if (currentIndex === i) {
      pauseAudio();
      audio.src = '';
      songName.textContent   = 'No track selected';
      songArtist.textContent = '—';
      seekSlider.value       = 0;
      currentTime.textContent = '0:00';
      durationEl.textContent  = '0:00';
      currentIndex = -1;
      isPlaying    = false;
      coverArt.classList.remove('playing');
      playPauseBtn.textContent = '▶';
    } else if (currentIndex > i) {
      
      currentIndex--;
    }
    rebuildSongList();
    updateSongCount();
    
    if (songs.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.id = 'emptyState';
      empty.innerHTML = '<span class="empty-icon">♪</span><p>No songs added yet.</p><p>Click "Add Songs" to get started.</p>';
      songList.appendChild(empty);
    }
  });

  songList.appendChild(li);
}

// CO5: Project quality/safety (escape user-controlled text before inserting into HTML).
function escHtml(s) {
  
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function loadSong(index) {
  if (index < 0 || index >= songs.length) return;
  currentIndex = index;
  const song   = songs[index];
  audio.src    = song.url;
  songName.textContent    = song.name;
  songArtist.textContent  = song.ext + ' · Local File';
  seekSlider.value        = 0;
  currentTime.textContent = '0:00';
  durationEl.textContent  = '0:00';
  highlightActiveSong(index);
}

// CO4: DOM selection + classList updates + scrollIntoView (UI feedback).
function highlightActiveSong(index) {
  
  document.querySelectorAll('.song-item').forEach(el => el.classList.remove('active'));
  const active = document.querySelector(`.song-item[data-index="${index}"]`);
  if (active) { active.classList.add('active'); active.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
}

function playAudio() {
  
  audio.play();
  isPlaying = true;
  playPauseBtn.textContent = '⏸';
  playPauseBtn.setAttribute('aria-label', 'Pause');
  coverArt.classList.add('playing');
}

function pauseAudio() {
  
  audio.pause();
  isPlaying = false;
  playPauseBtn.textContent = '▶';
  playPauseBtn.setAttribute('aria-label', 'Play');
  coverArt.classList.remove('playing');
}

function togglePlayPause() {
  if (songs.length === 0) return;
  if (currentIndex === -1) loadSong(0);
  isPlaying ? pauseAudio() : playAudio();
}

playPauseBtn.addEventListener('click', togglePlayPause);

nextBtn.addEventListener('click', function () {
  if (!songs.length) return;
  
  loadSong((currentIndex + 1) % songs.length);
  playAudio();
});

prevBtn.addEventListener('click', function () {
  if (!songs.length) return;
  
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  loadSong((currentIndex - 1 + songs.length) % songs.length);
  playAudio();
});

audio.addEventListener('ended', function () {
  
  if (songs.length > 1) { loadSong((currentIndex + 1) % songs.length); playAudio(); }
  else { pauseAudio(); seekSlider.value = 0; currentTime.textContent = '0:00'; }
});

audio.addEventListener('timeupdate', function () {
  if (!audio.duration) return;
  
  seekSlider.value        = (audio.currentTime / audio.duration) * 100;
  currentTime.textContent = formatTime(audio.currentTime);
  durationEl.textContent  = formatTime(audio.duration);
});

audio.addEventListener('loadedmetadata', function () {
  
  durationEl.textContent = formatTime(audio.duration);
});

seekSlider.addEventListener('input', function () {
  
  if (audio.duration) audio.currentTime = (this.value / 100) * audio.duration;
});

function formatTime(s) {
  if (isNaN(s)) return '0:00';
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
}


audio.volume = parseFloat(volumeSlider.value);

volumeSlider.addEventListener('input', function () {
  const vol = parseFloat(this.value);
  audio.volume            = vol;
  volumeLabel.textContent = Math.round(vol * 100) + '%';
  setVolumeIcon(vol);
});

function setVolumeIcon(vol) { 
  volumeIcon.textContent = vol === 0 ? '🔇' : vol < 0.4 ? '🔈' : vol < 0.7 ? '🔉' : '🔊';
}

let lastVolume = 0.8;
volumeIcon.addEventListener('click', function () {
  
  if (audio.volume > 0) {
    lastVolume = audio.volume;
    audio.volume = 0; volumeSlider.value = 0;
    volumeLabel.textContent = '0%'; volumeIcon.textContent = '🔇';
  } else {
    audio.volume = lastVolume; volumeSlider.value = lastVolume;
    volumeLabel.textContent = Math.round(lastVolume * 100) + '%';
    setVolumeIcon(lastVolume);
  }
});

function updateSongCount() {
  
  songCount.textContent = songs.length === 1 ? '1 track' : songs.length + ' tracks';
}

function updateEmptyState() {
  
  const es = document.getElementById('emptyState');
  if (songs.length > 0 && es) es.remove();
}


function rebuildSongList() {
  songList.innerHTML = '';
  songs.forEach(function (song, i) {
    addSongToList(song.name, song.ext, i);
  });
  if (currentIndex >= 0) highlightActiveSong(currentIndex);
}


const savePlaylistBtn = document.getElementById('savePlaylistBtn');
const playlistNameInput = document.getElementById('playlistNameInput');
const savedPlaylistsList = document.getElementById('savedPlaylistsList');

// CO3: Objects (keyed by playlist name) stored/loaded via JSON + localStorage.
function getSavedPlaylists() {
  
  return JSON.parse(localStorage.getItem('omsr-playlists') || '{}');
}

function renderSavedPlaylists() {
  const playlists = getSavedPlaylists();
  const keys = Object.keys(playlists);
  savedPlaylistsList.innerHTML = '';
  if (keys.length === 0) {
    savedPlaylistsList.innerHTML = '<p class="no-playlist-msg">No saved playlists yet.</p>';
    return;
  }
  keys.forEach(function (name) {
    const div = document.createElement('div');
    div.className = 'playlist-item';
    div.innerHTML = `
      <div class="playlist-item-info">
        <span class="playlist-item-name">${escHtml(name)}</span>
        <span class="playlist-item-count">${playlists[name].length} track${playlists[name].length !== 1 ? 's' : ''}</span>
      </div>
      <div class="playlist-item-actions">
        <button class="pl-load-btn" title="Load playlist">Load</button>
        <button class="pl-delete-btn" title="Delete playlist">✕</button>
      </div>`;

    div.querySelector('.pl-load-btn').addEventListener('click', function () {
      const saved = getSavedPlaylists()[name];
      if (!saved || saved.length === 0) return;
      
      alert('Note: Song files need to be re-added as blob URLs cannot be saved. Playlist name "' + name + '" has ' + saved.length + ' track(s): ' + saved.map(s => s.name).join(', '));
    });

    div.querySelector('.pl-delete-btn').addEventListener('click', function () {
      const playlists = getSavedPlaylists();
      delete playlists[name];
      localStorage.setItem('omsr-playlists', JSON.stringify(playlists));
      renderSavedPlaylists();
    });

    savedPlaylistsList.appendChild(div);
  });
}

savePlaylistBtn.addEventListener('click', function () {
  const name = playlistNameInput.value.trim();
  if (!name) { alert('Please enter a playlist name.'); return; }
  if (songs.length === 0) { alert('No songs in the current playlist to save.'); return; }
  const playlists = getSavedPlaylists();
  
  playlists[name] = songs.map(s => ({ name: s.name, ext: s.ext }));
  localStorage.setItem('omsr-playlists', JSON.stringify(playlists));
  playlistNameInput.value = '';
  renderSavedPlaylists();
  alert('Playlist "' + name + '" saved with ' + songs.length + ' track(s)!');
});


renderSavedPlaylists();
