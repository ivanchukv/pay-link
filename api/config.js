// Реквізити отримувача для сторінки оплати. Беруться зі змінних середовища, у коді їх нема.
// PAYEE_NAME — ПІБ або назва отримувача, PAYEE_IBAN — IBAN (UA…, 29 символів), PAYEE_CODE — ЄДРПОУ (8 цифр) або РНОКПП (10 цифр).
// DEMO=1 — демо-режим: сторінка показує попередження, а IBAN не перевіряється (у демо він навмисно недійсний).

function ibanValid(iban) {
  if (!/^UA\d{27}$/.test(iban)) return false;
  const moved = iban.slice(4) + iban.slice(0, 4);
  const digits = moved.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const d of digits) rest = (rest * 10 + Number(d)) % 97;
  return rest === 1;
}

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const demo = process.env.DEMO === '1';
  const name = (process.env.PAYEE_NAME || '').trim();
  const iban = (process.env.PAYEE_IBAN || '').replace(/\s+/g, '').toUpperCase();
  const code = (process.env.PAYEE_CODE || '').trim();

  const problems = [];
  if (!name) problems.push('PAYEE_NAME is empty');
  if (!demo && !ibanValid(iban)) problems.push('PAYEE_IBAN is not a valid Ukrainian IBAN');
  if (!/^(\d{8}|\d{10})$/.test(code)) problems.push('PAYEE_CODE must be 8 or 10 digits');

  if (problems.length) {
    console.error('config:', problems.join('; '));
    return res.status(500).json({ error: problems });
  }
  res.status(200).json({ name, iban, code, demo });
};
