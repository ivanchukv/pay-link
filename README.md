# Pay Link

Pay Link is for a Ukrainian sole proprietor (FOP) or company taking bank transfers. Usually you send your IBAN, name, tax code, amount, and purpose as text, and the client retypes it into their banking app, sometimes with mistakes. With Pay Link, you send one link instead.

The client opens it on their phone, sees the amount, the purpose and a list of Ukrainian banks, and taps the bank whose app they use. In some banks, the app opens a pre-filled transfer, so they only confirm. In others, the app opens and they copy the details from the page, one tap per field. There are two ways to make a link, use either one: send a message to your own Telegram bot, or fill in a short form on the website.

<img width="360" alt="The Pay Link payment page on a phone showing the amount, purpose, a list of Ukrainian bank buttons, and a section for paying by details." src="docs/img/pay.png" />

## What the client sees

- **Bank buttons.** One tap opens the client's bank app. In some banks the recipient, IBAN, amount, and purpose are already filled in, see the table below. The page builds a National Bank of Ukraine payment string and opens the bank app with it.
- **QR code on a computer.** If the client opens the link on a computer, they see a QR code to scan with their phone.
- **Recipient details with copy buttons.** If the bank app opens with an empty form, or the bank is not in the list, the client copies the recipient name, IBAN, tax code, amount, and purpose one by one.

What we tested so far:

| Bank | iPhone | Android |
| --- | --- | --- |
| monobank | Tested, form filled in | Not tested |
| A-Bank | Tested, form filled in | Not tested |
| PUMB | Tested, app opens with an empty form | Not tested |
| Privat24, Sense Bank, Raiffeisen, OTP Bank, UnexBank, izibank, VST bank, KredoBank, Ukrgasbank, Credit Agricole | Not tested | Not tested |

If you test a bank, open an issue with the result.

## What you need

- A free Vercel account.
- Your recipient details: name, IBAN, and tax code (EDRPOU, 8 digits, or RNOKPP, 10 digits).
- A Telegram account, if you want to use the bot.

## Install

### Step 1. Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fivanchukv%2Fpay-link&env=PAYEE_NAME,PAYEE_IBAN,PAYEE_CODE)

Vercel asks for three fields:

- `PAYEE_NAME`: the recipient name shown on the payment page.
- `PAYEE_IBAN`: the bank account IBAN.
- `PAYEE_CODE`: the 8-digit EDRPOU or 10-digit RNOKPP tax code.

After the deploy finishes, you get your own address and the page works. The IBAN is checked, so a wrong one shows an error instead of a broken page.

### Step 2. Connect the Telegram bot

You can skip this step and make links on the website.

1. Open `@BotFather` in Telegram, create a new bot, and copy its token.
2. In your Vercel project settings, add these environment variables:
   - `BOT_TOKEN`: the token from `@BotFather`.
   - `WEBHOOK_SECRET`: any random string of Latin letters, digits, `_` and `-`, for example `my_pay_link_2026`. Telegram rejects other characters.
   - `ADMIN_USERNAMES`: your Telegram username, comma-separated if several people use the bot (or use `ADMIN_IDS`).
   - `PAGE_URL` (optional): your site address. Without it, the bot uses the address it runs on.
3. Redeploy the project in Vercel.
4. Run this command once in a terminal, replacing the placeholders with your values:

```bash
curl "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=https://<your-site>/api/bot&secret_token=<WEBHOOK_SECRET>"
```

Only the people listed in `ADMIN_USERNAMES` or `ADMIN_IDS` can use the bot. Everyone else gets a "no access" reply.

## How to use

### From Telegram

Write the amount and purpose in one message, for example:

```
1100 Оплата за послуги
```

The bot speaks Ukrainian. Amounts like `850,50` and `1 100` work. The bot replies with the amount, purpose, and a link. Forward the link to the client.

The purpose can be up to 140 characters. If something is wrong, the bot says what to fix.


### On the website

Open `your-site/create`, enter the amount and the purpose, and press the button. Copy the link and send it to the client.

Your recipient details are filled in from your Vercel settings, so you only type the amount and purpose.

<img width="360" alt="The Pay Link web form at /create with fields for amount and purpose and a button to generate the payment link." src="docs/img/create.png" />

## Demo

- [Payment page](https://pay-link-demo.vercel.app/?s=1100&p=%D0%9E%D0%BF%D0%BB%D0%B0%D1%82%D0%B0%20%D0%B7%D0%B0%20%D0%BF%D0%BE%D1%81%D0%BB%D1%83%D0%B3%D0%B8)
- [Link form](https://pay-link-demo.vercel.app/create)

The recipient details in the demo are made up.

## Privacy

- Your recipient details live only in your Vercel settings, not in the code.
- A payment link carries only the amount and purpose, so nobody can change the recipient through a link.
- The page does not see or store the client's payment data. The transfer happens in the client's bank app.
- There is no database.

## License

MIT
