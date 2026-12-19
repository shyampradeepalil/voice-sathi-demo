const loginView = document.querySelector('#loginView');
const dashboardView = document.querySelector('#dashboardView');
const loginForm = document.querySelector('#loginForm');
const logoutButton = document.querySelector('#logoutButton');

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

if (sessionStorage.getItem('voiceSathiDemo') === 'true') showDashboard();
