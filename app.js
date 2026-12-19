const loginView = document.querySelector('#loginView');
const dashboardView = document.querySelector('#dashboardView');
const callView = document.querySelector('#callView');
const loginForm = document.querySelector('#loginForm');
const logoutButton = document.querySelector('#logoutButton');
const familyReply = document.querySelector('#familyReply');
const sendReply = document.querySelector('#sendReply');
const chat = document.querySelector('.wa-chat');
const API_URL = window.VOICE_SATHI_API_URL || '/.netlify/functions/bolna-webhook';
const parentName = document.querySelector('#parentName');
const parentRelation = document.querySelector('#parentRelation');
const greetingPreview = document.querySelector('#greetingPreview');
const callParentName = document.querySelector('#callParentName');
const callParentRelation = document.querySelector('#callParentRelation');
const callLanguage = document.querySelector('#callLanguage');
const callGreeting = document.querySelector('#callGreeting');
const callStatusLabel = document.querySelector('#callStatusLabel');
const callHelp = document.querySelector('#callHelp');
const startCallButton = document.querySelector('#startCallButton');
const endCallButton = document.querySelector('#endCallButton');
let bolnaCall = null;

const languageLabels = { en: 'English', kn: 'Kannada', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', ml: 'Malayalam', mr: 'Marathi', bn: 'Bengali', gu: 'Gujarati', pa: 'Punjabi', od: 'Odia', as: 'Assamese', ur: 'Urdu' };

function callGreetingText() {
  const name = callParentName.value.trim() || 'there';
  const term = callParentRelation.value === 'mother' ? 'amma' : callParentRelation.value === 'father' ? 'appa' : '';
  return `Hi ${name}${term ? ` ${term}` : ''}, I am Sathi.`;
}

function refreshCallGreeting() {
  callGreeting.textContent = callGreetingText();
}

async function loadBolnaSdk() {
  if (window.BolnaWebCall) return window.BolnaWebCall;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/gh/bolna-ai/web-call@v3.2.0/dist/bolna-web-call.min.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('The Bolna web-call SDK could not be loaded.'));
    document.head.appendChild(script);
  });
  return window.BolnaWebCall;
}

function showCallView() {
  dashboardView.classList.add('hidden');
  callView.classList.remove('hidden');
  const saved = JSON.parse(localStorage.getItem('voiceSathiProfile') || '{}');
  if (saved.name) callParentName.value = saved.name;
  if (saved.relation) callParentRelation.value = saved.relation;
  const savedLanguage = localStorage.getItem('voiceSathiLanguage');
  if (savedLanguage && Object.keys(languageLabels).includes(savedLanguage)) callLanguage.value = savedLanguage;
  refreshCallGreeting();
}

function showDashboardView() {
  callView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  refreshWellbeing();
}

function greetingText() {
  const name = parentName.value.trim() || 'there';
  const term = parentRelation.value === 'mother' ? 'amma' : parentRelation.value === 'father' ? 'appa' : '';
  return `Hi ${name}${term ? ` ${term}` : ''}, I am Sathi.`;
}

function refreshGreeting() {
  greetingPreview.textContent = greetingText();
  localStorage.setItem('voiceSathiProfile', JSON.stringify({ name: parentName.value.trim(), relation: parentRelation.value }));
}

try {
  const saved = JSON.parse(localStorage.getItem('voiceSathiProfile') || '{}');
  if (saved.name) parentName.value = saved.name;
  if (saved.relation) parentRelation.value = saved.relation;
} catch {}
refreshGreeting();
parentName.addEventListener('input', refreshGreeting);
parentRelation.addEventListener('change', refreshGreeting);
document.querySelector('#saveProfile').addEventListener('click', (event) => {
  refreshGreeting();
  event.currentTarget.textContent = 'Profile saved';
  setTimeout(() => { event.currentTarget.textContent = 'Save parent profile'; }, 1200);
});

callParentName.addEventListener('input', refreshCallGreeting);
callParentRelation.addEventListener('change', refreshCallGreeting);
callLanguage.addEventListener('change', () => {
  localStorage.setItem('voiceSathiLanguage', callLanguage.value);
  callHelp.textContent = `Sathi will start in ${languageLabels[callLanguage.value]}. It can switch when the caller speaks another supported language.`;
});

document.querySelector('#openCallTab').addEventListener('click', showCallView);
document.querySelector('#backToDashboard').addEventListener('click', showDashboardView);
document.querySelector('#callLogoutButton').addEventListener('click', () => {
  sessionStorage.removeItem('voiceSathiDemo');
  callView.classList.add('hidden');
  loginView.classList.remove('hidden');
});

startCallButton.addEventListener('click', async () => {
  startCallButton.disabled = true;
  callStatusLabel.textContent = 'Connecting to Sathi…';
  callHelp.textContent = 'Please allow microphone access when your browser asks.';
  try {
    const BolnaWebCall = await loadBolnaSdk();
    bolnaCall = new BolnaWebCall({ sessionUrl: '/.netlify/functions/bolna-session' });
    bolnaCall.on('call-start', () => {
      callStatusLabel.textContent = 'Live call with Sathi';
      endCallButton.disabled = false;
      callHelp.textContent = `Sathi is listening in ${languageLabels[callLanguage.value]}. You can speak naturally.`;
    });
    bolnaCall.on('call-end', ({ reason } = {}) => {
      callStatusLabel.textContent = 'Call ended';
      endCallButton.disabled = true;
      startCallButton.disabled = false;
      callHelp.textContent = reason ? `Call ended: ${reason}. The family brief will refresh when Bolna sends the result.` : 'Call ended. The family brief will refresh when Bolna sends the result.';
      bolnaCall = null;
    });
    bolnaCall.on('error', (error) => {
      bolnaCall = null;
      startCallButton.disabled = false;
      endCallButton.disabled = true;
      callStatusLabel.textContent = 'Web call could not connect';
      callHelp.textContent = error?.message || 'Bolna could not connect this call.';
    });
    await bolnaCall.start({ userData: { name: callParentName.value.trim() || 'there', relation: callParentRelation.value, agent_language: callLanguage.value } });
  } catch (error) {
    bolnaCall = null;
    startCallButton.disabled = false;
    callStatusLabel.textContent = 'Web call is not configured';
    callHelp.textContent = /BOLNA_API_KEY|Session mint failed: HTTP 503/i.test(error.message) ? 'Add BOLNA_API_KEY to Netlify environment variables to enable live calls from this tab.' : error.message;
  }
});

endCallButton.addEventListener('click', () => bolnaCall?.stop());

function showDashboard() {
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  sessionStorage.setItem('voiceSathiDemo', 'true');
  refreshWellbeing();
}

function display(value, fallback = '—') {
  return value === undefined || value === null || value === '' ? fallback : String(value);
}

function statusLabel(status) {
  return String(status || 'stable').replaceAll('_', ' ');
}

function renderWellbeing(data) {
  if (!data) return;
  const status = statusLabel(data.overall_status);
  const intensity = display(data.emotional_intensity);
  document.querySelector('#checkinLabel').textContent = `Latest check-in · ${new Date(data.created_at).toLocaleString()}`;
  document.querySelector('#headline').textContent = `Lakshmi amma is feeling ${display(data.mood, 'unclear')}, and ${status}.`;
  document.querySelector('#headlineDetail').textContent = 'Sathi listened to the completed call and refreshed this family brief automatically.';
  document.querySelector('#moodValue').textContent = display(data.mood, 'Not classified');
  document.querySelector('#moodTag').textContent = status === 'stable' ? 'Stable' : 'Needs attention';
  document.querySelector('#intensityValue').textContent = intensity === 'not classified' ? intensity : `${intensity} / 5`;
  document.querySelector('#statusValue').textContent = status;
  document.querySelector('#statusTag').textContent = status === 'urgent' ? 'Immediate attention' : 'From latest call';
  const concerns = Array.isArray(data.main_concerns) ? data.main_concerns : [data.main_concerns];
  const list = document.querySelector('#concernsList');
  list.replaceChildren(...(concerns.filter(Boolean).length ? concerns.filter(Boolean) : ['No main concerns recorded.']).map((item) => { const li = document.createElement('li'); li.textContent = item; return li; }));
  document.querySelector('#followupText').textContent = display(data.requested_family_action, 'None recorded');
  document.querySelector('#waGreeting').innerHTML = '<strong>Voice Sathi</strong><br />Hi, here is Lakshmi amma’s latest wellbeing update from the completed call.';
  document.querySelector('#waSummary').innerHTML = `💛 <strong>Overall status: ${status}</strong><br /><br />Mood: ${display(data.mood)}<br />Intensity: ${intensity}/5<br />Loneliness signal: ${data.loneliness_detected ? 'Yes' : 'No'}<br /><br />${display(data.summary)}`;
  document.querySelector('#waAction').innerHTML = `${display(data.requested_family_action, 'No requested family action recorded.')}<span class="wa-time">Updated ✓✓</span>`;
}

async function refreshWellbeing() {
  try {
    const response = await fetch(API_URL, { cache: 'no-store' });
    if (!response.ok) return;
    const body = await response.json();
    renderWellbeing(body.latest || body.wellbeing);
  } catch {
    // Static preview remains usable when the API is not deployed yet.
  }
}

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  showDashboard();
});

logoutButton.addEventListener('click', () => {
  sessionStorage.removeItem('voiceSathiDemo');
  dashboardView.classList.add('hidden');
  loginView.classList.remove('hidden');
});

function sendFamilyReply() {
  const message = familyReply.value.trim();
  if (!message) return;
  const outgoing = document.createElement('div');
  outgoing.className = 'wa-bubble outgoing';
  outgoing.textContent = message;
  const time = document.createElement('span');
  time.className = 'wa-time';
  time.textContent = 'Now ✓✓';
  outgoing.appendChild(time);
  chat.appendChild(outgoing);
  familyReply.value = '';
  chat.scrollTop = chat.scrollHeight;
  setTimeout(() => {
    const response = document.createElement('div');
    response.className = 'wa-bubble incoming';
    response.innerHTML = '<strong>Voice Sathi</strong><br>For more details, please ask about Lakshmi amma’s mood, sleep, concerns, safety, or the recommended family follow-up.';
    chat.appendChild(response);
    chat.scrollTop = chat.scrollHeight;
  }, 350);
}

sendReply.addEventListener('click', sendFamilyReply);
familyReply.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') sendFamilyReply();
});

document.querySelectorAll('.toggle').forEach((button) => {
  button.addEventListener('click', () => {
    button.classList.toggle('active');
    button.textContent = button.classList.contains('active') ? 'On' : 'Off';
  });
});

document.querySelector('.request-button').addEventListener('click', (event) => {
  event.currentTarget.textContent = 'Request created';
  event.currentTarget.classList.add('created');
  document.querySelector('.request-status').textContent = 'Volunteer matching pending';
});

const languageSelect = document.querySelector('#languageSelect');
const languageStatus = document.querySelector('#languageStatus');
languageSelect.addEventListener('change', () => {
  languageStatus.textContent = `Ready for ${languageSelect.value}`;
  const code = Object.entries(languageLabels).find(([, label]) => label === languageSelect.value)?.[0] || 'en';
  localStorage.setItem('voiceSathiLanguage', code);
});

if (sessionStorage.getItem('voiceSathiDemo') === 'true') showDashboard();
setInterval(refreshWellbeing, 15000);
