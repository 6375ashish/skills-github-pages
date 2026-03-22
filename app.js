const state = {
  wifi: true,
  bluetooth: false,
  flashlight: false,
  focus: false,
  brightness: 65,
  volume: 40,
  app: 'camera'
};

const elements = {
  listenButton: document.getElementById('listenButton'),
  transcript: document.getElementById('transcript'),
  liveIndicator: document.getElementById('liveIndicator'),
  brightnessRange: document.getElementById('brightnessRange'),
  volumeRange: document.getElementById('volumeRange'),
  brightnessValue: document.getElementById('brightnessValue'),
  volumeValue: document.getElementById('volumeValue'),
  activityLog: document.getElementById('activityLog'),
  appState: document.getElementById('appState'),
  wifiStatus: document.getElementById('wifiStatus'),
  bluetoothStatus: document.getElementById('bluetoothStatus'),
  flashlightStatus: document.getElementById('flashlightStatus'),
  focusStatus: document.getElementById('focusStatus')
};

const appLabels = {
  camera: 'Camera ready',
  maps: 'Maps opened for navigation',
  music: 'Music app queued for playback',
  messages: 'Messages app ready for dictation'
};

function addLog(message) {
  const item = document.createElement('li');
  item.textContent = `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — ${message}`;
  elements.activityLog.prepend(item);

  while (elements.activityLog.children.length > 6) {
    elements.activityLog.removeChild(elements.activityLog.lastChild);
  }
}

function updateUI() {
  elements.brightnessRange.value = state.brightness;
  elements.volumeRange.value = state.volume;
  elements.brightnessValue.textContent = `${state.brightness}%`;
  elements.volumeValue.textContent = `${state.volume}%`;
  elements.wifiStatus.textContent = state.wifi ? 'On' : 'Off';
  elements.bluetoothStatus.textContent = state.bluetooth ? 'On' : 'Off';
  elements.flashlightStatus.textContent = state.flashlight ? 'On' : 'Off';
  elements.focusStatus.textContent = state.focus ? 'On' : 'Off';
  elements.appState.textContent = appLabels[state.app];

  document.querySelectorAll('.toggle-card').forEach((button) => {
    button.classList.toggle('active', state[button.dataset.toggle]);
  });

  document.querySelectorAll('.app-card').forEach((button) => {
    button.classList.toggle('active', button.dataset.app === state.app);
  });
}

function setToggle(name, enabled) {
  state[name] = enabled;
  updateUI();
  addLog(`${name.charAt(0).toUpperCase() + name.slice(1)} turned ${enabled ? 'on' : 'off'}.`);
}

function setApp(appName) {
  state.app = appName;
  updateUI();
  addLog(`${appName.charAt(0).toUpperCase() + appName.slice(1)} opened.`);
}

function setSlider(name, value) {
  state[name] = Math.max(0, Math.min(100, value));
  updateUI();
  addLog(`${name.charAt(0).toUpperCase() + name.slice(1)} set to ${state[name]}%.`);
}

function processCommand(rawCommand) {
  const command = rawCommand.trim().toLowerCase();
  elements.transcript.textContent = rawCommand;

  if (!command) {
    addLog('No command detected.');
    return;
  }

  const percentMatch = command.match(/(brightness|volume).*?(\d{1,3})/);
  if (percentMatch) {
    setSlider(percentMatch[1], Number(percentMatch[2]));
    return;
  }

  if (command.includes('open camera')) return setApp('camera');
  if (command.includes('open maps')) return setApp('maps');
  if (command.includes('open music')) return setApp('music');
  if (command.includes('open messages')) return setApp('messages');

  if (command.includes('turn on wifi') || command.includes('enable wifi')) return setToggle('wifi', true);
  if (command.includes('turn off wifi') || command.includes('disable wifi')) return setToggle('wifi', false);
  if (command.includes('turn on bluetooth') || command.includes('enable bluetooth')) return setToggle('bluetooth', true);
  if (command.includes('turn off bluetooth') || command.includes('disable bluetooth')) return setToggle('bluetooth', false);
  if (command.includes('turn on flashlight')) return setToggle('flashlight', true);
  if (command.includes('turn off flashlight')) return setToggle('flashlight', false);
  if (command.includes('enable focus mode') || command.includes('turn on focus mode')) return setToggle('focus', true);
  if (command.includes('disable focus mode') || command.includes('turn off focus mode')) return setToggle('focus', false);

  addLog(`Command not recognized: “${rawCommand}”.`);
}

elements.brightnessRange.addEventListener('input', (event) => {
  state.brightness = Number(event.target.value);
  updateUI();
});

elements.volumeRange.addEventListener('input', (event) => {
  state.volume = Number(event.target.value);
  updateUI();
});

document.querySelectorAll('.toggle-card').forEach((button) => {
  button.addEventListener('click', () => setToggle(button.dataset.toggle, !state[button.dataset.toggle]));
});

document.querySelectorAll('.app-card').forEach((button) => {
  button.addEventListener('click', () => setApp(button.dataset.app));
});

document.querySelectorAll('.chip').forEach((button) => {
  button.addEventListener('click', () => processCommand(button.dataset.command));
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.addEventListener('start', () => {
    elements.liveIndicator.textContent = 'Listening';
    elements.listenButton.classList.add('listening');
    elements.listenButton.setAttribute('aria-pressed', 'true');
  });

  recognition.addEventListener('end', () => {
    elements.liveIndicator.textContent = 'Idle';
    elements.listenButton.classList.remove('listening');
    elements.listenButton.setAttribute('aria-pressed', 'false');
  });

  recognition.addEventListener('result', (event) => {
    processCommand(event.results[0][0].transcript);
  });

  recognition.addEventListener('error', (event) => {
    addLog(`Voice recognition error: ${event.error}.`);
  });

  elements.listenButton.addEventListener('click', () => recognition.start());
} else {
  elements.liveIndicator.textContent = 'Voice unavailable';
  elements.listenButton.disabled = true;
  elements.listenButton.querySelector('span:last-child').textContent = 'Voice not supported';
  addLog('Speech Recognition API is not available in this browser.');
}

updateUI();
