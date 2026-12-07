// Cloudflare Worker: принимает заявку с сайта и пересылает в Telegram.
// Токен хранится ТОЛЬКО здесь (Settings → Variables and Secrets), не в HTML.
//   Secrets:  BOT_TOKEN (новый токен из @BotFather), CHAT_ID (ваш chat_id)
//   Variable: ALLOWED_ORIGIN (например https://vami-studio.com, без слэша в конце)
// После деплоя вставьте URL воркера в index.html: const FORM_ENDPOINT = '...';
export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || req.headers.get('Origin') !== env.ALLOWED_ORIGIN)
      return new Response('forbidden', { status: 403, headers: cors });

    let d;
    try { d = await req.json(); } catch { return new Response('bad json', { status: 400, headers: cors }); }

    const clip = (s, n) => String(s || '').slice(0, n);
    const text =
      `🔔 НОВАЯ ЗАЯВКА с сайта!\n\n👤 Имя: ${clip(d.name, 80)}\n📱 Контакт: ${clip(d.contact, 120)}\n` +
      `📚 Предмет: ${clip(d.subject, 200) || 'не указан'}\n👥 Для кого: ${clip(d.forWho, 40)}\n` +
      `🌐 Язык сайта: ${clip(d.lang, 5)}\n📝 Детали: ${clip(d.details, 1500) || 'не указаны'}`;

    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text }),
    });
    return new Response(JSON.stringify({ ok: r.ok }), {
      status: r.ok ? 200 : 502,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  },
};
