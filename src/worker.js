const BOT = "geopolit_chat_bot";
const pick = a => a[Math.floor(Math.random() * a.length)];
const nm = u => (u && (u.first_name || u.username)) || "друг";

const TRUTH = [
  "Какое твоё самое смешное воспоминание из детства?",
  "Какая песня у тебя сейчас на повторе?",
  "Что тебя в последний раз заставило смеяться до слёз?",
  "Какой навык ты хотел(а) бы освоить за один день?",
  "Что бы ты съел(а) прямо сейчас, если бы можно было всё?",
  "Какая у тебя самая странная привычка?",
  "Фильм, который ты пересматривал(а) больше всего раз?",
  "Кому из чата ты бы доверил(а) выбирать тебе подарок?"
];
const DARE = [
  "Отправь в чат своё последнее фото из галереи (если не жалко)",
  "Напиши сообщение, используя только эмодзи, а мы угадаем",
  "Расскажи анекдот. Если не смешно, штраф: стикер",
  "Придумай прозвище для человека выше и объясни его",
  "Опиши свой день как рекламу фильма",
  "Отправь голосовое: прочитай любую фразу голосом диктора"
];
const BALL = [
  "Да, определённо ✨", "Скорее да", "Знаки говорят «да»", "Пока неясно, спроси позже 🔮",
  "Лучше не рассказывать тебе сейчас 🤐", "Не стоит на это рассчитывать", "Мой ответ: нет", "Скорее нет, но шанс есть"
];
const COMPL = [
  "с тобой в чате всегда тепло 🫶", "у тебя отличное чувство юмора", "ты умеешь поддержать в нужный момент",
  "с тобой интересно разговаривать", "ты делаешь этот чат лучше", "у тебя классный вкус"
];
const TOPIC = [
  "Какое место на Земле вы бы выбрали для идеального отпуска?",
  "Какую суперспособность вы бы взяли и почему?",
  "Что вы бы забрали с собой на необитаемый остров?",
  "Какая книга или фильм вас запомнились больше всего?",
  "Кем бы вы стали, если бы не ваша профессия?",
  "Какой был лучший день за этот год?"
];
const WYR = [
  "Что выберете: путешествовать в прошлое или в будущее?",
  "Жить на море или в горах?",
  "Уметь летать или быть невидимым?",
  "Всегда лето или всегда зима?",
  "Знать все языки или играть на всех инструментах?",
  "Завтрак весь день или десерт на каждый приём пищи?"
];
const FORT = [
  "Сегодня тебя ждёт приятная неожиданность 🌟",
  "Скоро получишь хорошие новости",
  "Хороший день, чтобы написать старому другу",
  "Тебе сегодня повезёт с едой 🍕",
  "Кто-то сегодня о тебе подумает с теплом"
];
const NICE = [
  "Я тут! 🫡", "Слышу вас, дорогие мои 💛", "Чат без меня уже не тот, да? 😄",
  "Тссс, я подслушиваю, но по-доброму 👀", "Кто-то звал самого милого бота?"
];

function answer(m) {
  const t = m.text.trim();
  const first = t.split(/\s+/)[0];
  const [cmdRaw, to] = first.split("@");
  if (to && to.toLowerCase() !== BOT) return null;
  const cmd = cmdRaw.toLowerCase();
  const arg = t.slice(first.length).trim();
  const me = nm(m.from);
  const target = m.reply_to_message ? nm(m.reply_to_message.from) : null;

  switch (cmd) {
    case "/start":
    case "/help":
      return "Привет! Я бот для совместных посиделок 🫶\n\n/truth /dare: правда или действие\n/ball вопрос: шар предсказаний\n/rate что-то: оценка 0-10\n/compliment и /hug: ответом на сообщение\n/topic /wyr: темы и выборы\n/fortune: предсказание\n/coin /dice /choose а | б";
    case "/truth": return "🙊 Правда: " + pick(TRUTH);
    case "/dare": return "🎯 Действие: " + pick(DARE);
    case "/ball": return arg ? "🔮 " + pick(BALL) : "Задай вопрос: /ball будет ли пицца сегодня?";
    case "/rate": return arg ? `⭐ «${arg}»: ${Math.floor(Math.random() * 11)}/10` : "Что оценить? /rate чей-то мем";
    case "/compliment": return `💌 ${target || me}, ${pick(COMPL)}`;
    case "/hug": return target ? `🤗 ${me} обнимает ${target}` : `🤗 ${me}, держи виртуальные объятия`;
    case "/topic": return "💬 " + pick(TOPIC);
    case "/wyr": return "🤔 " + pick(WYR);
    case "/fortune": return `🔮 ${me}, ${pick(FORT)}`;
    case "/coin": return Math.random() < 0.5 ? "🪙 Орёл" : "🪙 Решка";
    case "/dice": return "🎲 Выпало: " + (1 + Math.floor(Math.random() * 6));
    case "/choose": {
      const o = arg.split("|").map(s => s.trim()).filter(Boolean);
      return o.length < 2 ? "Напиши варианты через |, например: /choose чай | кофе" : "Выбираю: " + pick(o);
    }
  }
  if (t.toLowerCase().includes("@" + BOT)) return pick(NICE);
  return null;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== "/webhook" || req.method !== "POST") return new Response("ok");
    if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.WEBHOOK_SECRET)
      return new Response("no", { status: 403 });
    const u = await req.json();
    const m = u.message;
    if (m && m.text) {
      const text = answer(m);
      if (text) await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: m.chat.id, text, reply_parameters: { message_id: m.message_id } })
      });
    }
    return new Response("ok");
  }
};
