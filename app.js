const loginView = document.querySelector('#loginView');
const dashboardView = document.querySelector('#dashboardView');
const loginForm = document.querySelector('#loginForm');
const logoutButton = document.querySelector('#logoutButton');
const familyReply = document.querySelector('#familyReply');
const sendReply = document.querySelector('#sendReply');
const chat = document.querySelector('.wa-chat');

function showDashboard() {
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  sessionStorage.setItem('voiceSathiDemo', 'true');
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
});

if (sessionStorage.getItem('voiceSathiDemo') === 'true') showDashboard();
