const partnershipForm = document.querySelector('#partnership-form');
const partnershipEmail = document.querySelector('#partnership-email');

partnershipForm.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(partnershipForm);
  const labels = {
    name: 'Имя',
    company: 'Компания',
    email: 'Электронная почта',
    phone: 'Телефон',
    message: 'Комментарий'
  };
  const lines = [];

  for (const [field, label] of Object.entries(labels)) {
    const value = fields.get(field).trim();
    if (value) lines.push(label + ': ' + value);
  }

  const draft = document.createElement('a');
  draft.href = partnershipEmail.href + '?subject=' + encodeURIComponent('Неоэнамель — заявка на сотрудничество')
    + '&body=' + encodeURIComponent(lines.join('\r\n'));
  draft.click();
});

partnershipForm.hidden = false;
