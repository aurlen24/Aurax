const routes = {
  home: 'Главная',
  information: 'Информация',
  apply: 'Анкета участника',
  about: 'О нас'
};
const form = document.querySelector('#application-form');
const fields = [...form.querySelectorAll('input, select, textarea')];
const result = document.querySelector('#telegram-result');
const error = document.querySelector('#form-error');
let preparedMessage = '';

function route() {
  const requested = location.hash.slice(1) || 'home';
  if (requested === 'content') {
    document.querySelector('main').scrollIntoView();
    return;
  }
  const page = Object.hasOwn(routes, requested) ? requested : 'home';
  document.querySelectorAll('.page').forEach(section => {
    section.hidden = section.id !== page;
  });
  document.querySelectorAll('.site-header nav a').forEach(link => {
    if (link.hash === '#' + page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.body.dataset.page = page;
  document.title = 'AURAX — ' + routes[page];
  window.scrollTo({top: 0, behavior: 'instant'});
}
window.addEventListener('hashchange', route);
route();

function validate() {
  const name = form.elements.name;
  const age = form.elements.age;
  name.setCustomValidity(name.value.trim() ? '' : 'Введи своё имя.');
  age.setCustomValidity('');
  if (!age.value || !Number.isInteger(Number(age.value)) || Number(age.value) < 14 || Number(age.value) > 120) {
    age.setCustomValidity('Укажи возраст от 14 до 120 лет целым числом.');
  }
  fields.forEach(field => {
    field.setAttribute('aria-invalid', String(!field.checkValidity()));
  });
  const invalid = fields.find(field => !field.validity.valid);
  if (!invalid) {
    error.hidden = true;
    return true;
  }
  const messages = {
    name: 'Введи своё имя.',
    age: 'Укажи возраст от 14 до 120 лет целым числом.',
    status: 'Выбери, есть ли у тебя ИП или самозанятость.',
    blocks: 'Укажи, есть ли блокировки карт или счетов.'
  };
  error.textContent = messages[invalid.name] || 'Проверь заполнение анкеты.';
  error.hidden = false;
  invalid.setAttribute('aria-describedby', 'form-error');
  invalid.focus();
  return false;
}

function getMessage() {
  const data = new FormData(form);
  const value = key => String(data.get(key) || '').trim();
  return [
    'AURAX — АНКЕТА УЧАСТНИКА',
    '',
    '01. Имя: ' + value('name'),
    '02. Возраст: ' + value('age'),
    '03. ИП / самозанятость: ' + value('status'),
    '04. Блокировки карт или счетов: ' + value('blocks'),
    '05. Реферальная ссылка: ' + (value('referral') || 'Не указана'),
    '06. Дополнительная информация:',
    value('notes') || 'Нет'
  ].join('\n');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!validate()) return;
  preparedMessage = getMessage();
  const url = 'https://t.me/clcmd?text=' + encodeURIComponent(preparedMessage);
  document.querySelector('#telegram-link').href = url;
  document.querySelector('#message-preview').value = preparedMessage;
  document.querySelector('#copy-status').textContent = '';
  result.hidden = false;
  // Open synchronously inside the user gesture so popup blockers can allow it.
  window.open(url, '_blank', 'noopener,noreferrer');
});

fields.forEach(field => {
  field.addEventListener('input', () => {
    field.setCustomValidity('');
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    result.hidden = true;
    error.hidden = true;
  });
  field.addEventListener('change', () => { result.hidden = true; });
});

document.querySelector('#copy-application').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(preparedMessage);
    status.textContent = 'Анкета скопирована. Вставь её в чат @clcmd.';
  } catch {
    const details = result.querySelector('details');
    const preview = document.querySelector('#message-preview');
    details.open = true;
    preview.focus();
    preview.select();
    status.textContent = 'Текст выделен. Нажми Ctrl+C, чтобы скопировать анкету.';
  }
});
