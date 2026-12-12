import json, os, datetime, urllib.request, urllib.parse
qs = json.load(open("questions.json", encoding="utf-8"))
day = (datetime.date.today() - datetime.date(2026, 1, 1)).days
q = qs[day % len(qs)]
data = {"chat_id": os.environ["CHAT"], "text": "🗺️ Вопрос дня\n\n" + q}
url = f"https://api.telegram.org/bot{os.environ['TOKEN']}/sendMessage"
print(urllib.request.urlopen(urllib.request.Request(
    url, urllib.parse.urlencode(data).encode())).read())
