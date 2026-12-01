// Telegram-бот: адмін пише «1100 Оплата за послуги» → бот відповідає лінкою на сторінку оплати.
// Змінні середовища: BOT_TOKEN, WEBHOOK_SECRET, ADMIN_USERNAMES (через кому, без @), ADMIN_IDS (через кому), PAGE_URL (необов'язково).

const HELP =
  'Напишіть суму й призначення платежу одним повідомленням, наприклад:\n\n' +
  '1100 Оплата за послуги\n' +
  '850,50 Оплата замовлення №12\n\n' +
  'У відповідь прийде посилання для клієнта.';

function allowed(from) {
  if (!from) return false;
  const ids = (process.env.ADMIN_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const names = (process.env.ADMIN_USERNAMES || '').split(',').map((s) => s.trim().replace(/^@/, '').toLowerCase()).filter(Boolean);
  return ids.includes(String(from.id)) || (from.username && names.includes(from.username.toLowerCase()));
}

// «1 100,50 грн Оплата …» → { sum: 1100.5, purpose: 'Оплата …' }
function parse(text) {
  const m = text.trim().match(/^(\d{1,3}(?:[  ]\d{3})+|\d+)(?:[.,](\d{1,2}))?\s*(?:грн\.?|₴|uah)?\s*([\s\S]*)$/i);
  if (!m) return null;
  const sum = parseFloat(m[1].replace(/[  ]/g, '') + '.' + (m[2] || '0'));
  const purpose = m[3].replace(/\s+/g, ' ').trim();
  return { sum, purpose };
}

function fmt(sum) {
  const [i, f] = sum.toFixed(2).split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ',' + f;
}

async function send(chatId, text) {
  await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }),
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(200).send('ok');
  // Бот необов'язковий: без BOT_TOKEN сайт працює, посилання створюються на /create
  if (!process.env.BOT_TOKEN || !process.env.WEBHOOK_SECRET) return res.status(200).send('bot is not configured');
  if (req.headers['x-telegram-bot-api-secret-token'] !== process.env.WEBHOOK_SECRET) return res.status(401).send('no');

  const msg = req.body && req.body.message;
  if (!msg || !msg.text) return res.status(200).send('ok');
  const chatId = msg.chat.id;
  const text = msg.text.trim();

  try {
    if (!allowed(msg.from)) {
      console.log('denied', JSON.stringify({ id: msg.from && msg.from.id, username: msg.from && msg.from.username }));
      await send(chatId, 'Немає доступу.');
      return res.status(200).send('ok');
    }
    console.log('admin', JSON.stringify({ id: msg.from.id, username: msg.from.username }));

    if (text.startsWith('/')) {
      await send(chatId, HELP);
      return res.status(200).send('ok');
    }

    const p = parse(text);
    if (!p || !(p.sum > 0) || p.sum > 999999999.99) {
      await send(chatId, 'Не зрозумів суму. ' + HELP);
    } else if (!p.purpose) {
      await send(chatId, 'Додайте призначення після суми, наприклад:\n' + fmt(p.sum) + ' Оплата за послуги');
    } else if (p.purpose.length > 140) {
      await send(chatId, 'Призначення задовге: ' + p.purpose.length + ' символів, можна до 140.');
    } else {
      const s = Number.isInteger(p.sum) ? String(p.sum) : p.sum.toFixed(2);
      // PAGE_URL необов'язковий: без нього — адреса сайту, на якому працює бот
      const base = (process.env.PAGE_URL || 'https://' + req.headers.host).replace(/\/$/, '');
      const url = base + '/?' + new URLSearchParams({ s, p: p.purpose }).toString();
      await send(chatId, `${fmt(p.sum)} ₴ — ${p.purpose}\n\n${url}`);
    }
  } catch (e) {
    console.error(e);
  }
  return res.status(200).send('ok');
};
