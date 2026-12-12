# Плагин на своём сервере (домашний сервер, Lampac, любой веб-сервер)

[Версия на английском](self-hosting.md)

Подходит, если Lampa должна загружать плагин с вашего сервера, а не с GitHub Pages или jsDelivr.

| Обозначение | Что подставить |
|---|---|
| `<YOUR_SERVER_IP>` | адрес сервера в домашней сети (например, из `ip -4 addr` в Linux) |
| `<PORT>` | порт веб-сервера, который отдаёт файл (например, порт вашего Lampac) |
| `<PLUGINS_DIR>` | папка, которую этот веб-сервер публикует как `/plugins/` |

## 1. Скачать и проверить

```sh
VERSION=v1.1.2                   # или другой выпуск, например v1.1.1
curl -fsSLO "https://cdn.jsdelivr.net/gh/emoorpheus/lampa-adaptive-subtitles@$VERSION/dist/adaptive_subs.js"
curl -fsSLO "https://cdn.jsdelivr.net/gh/emoorpheus/lampa-adaptive-subtitles@$VERSION/dist/SHA256SUMS"
sha256sum -c SHA256SUMS          # macOS: shasum -a 256 -c SHA256SUMS
head -c 120 adaptive_subs.js     # "Adaptive Subtitles for Lampa v1.1.2 …"
```

## 2. Установить (при обновлении сохраните копию)

```sh
cd <PLUGINS_DIR>
[ -f adaptive_subs.js ] && sudo cp -a adaptive_subs.js "adaptive_subs.js.bak-$(date +%F)"
sudo install -m 644 /path/to/downloaded/adaptive_subs.js adaptive_subs.js
```

Проверьте с другого устройства в той же сети:

```sh
curl -s "http://<YOUR_SERVER_IP>:<PORT>/plugins/adaptive_subs.js" | head -c 120
```

## 3. Подключить в Lampa

**Настройки → Расширения → Добавить плагин**:
`http://<YOUR_SERVER_IP>:<PORT>/plugins/adaptive_subs.js?v=1.1.2`, затем перезапустите Lampa. В `?v=` укажите скачанную версию.

Оставляйте версию в адресе и меняйте её при каждом обновлении (`?v=1.0.1`, …): к адресам с IP-адресом Lampa не добавляет свой
параметр против кэша (см. [Обновление и кэш](#обновление-и-кэш)).

Если сама Lampa открыта по `https://`, адрес плагина тоже должен быть `https://`: браузеры блокируют скрипты `http://` на
страницах `https://` ([смешанное содержимое](https://developer.mozilla.org/en-US/docs/Web/Security/Mixed_content)).

## Обновление и кэш

Lampa добавляет к адресам плагинов параметры — случайный `reset=…` (чтобы обойти кэш), `logged`, `origin` и, если вы вошли в
аккаунт Lampa (CUB), `email` — **только если в адресе нет IPv4-адреса** (функция `addPluginParams` в `app.min.js`
[веб-сборки Lampa](https://github.com/yumata/lampa), проверено в версии 3.4.4). С адресом вида `http://<YOUR_SERVER_IP>/…` ни один
из них не отправляется (почта аккаунта остаётся на устройстве), но устройство может продолжать брать старую копию из кэша.

Загруженная версия видна в **Настройки → Адаптивные субтитры → Отчёт для разработчика** (первая строка, с 1.1.1). Где есть консоль (браузер на компьютере, инструменты разработчика ТВ), ищите строку
`[AdaptiveSubs] v1.1.2 initialized`. На ТВ без консоли убедитесь, что загружен новый файл:

1. полностью закройте Lampa и откройте снова;
2. если не уверены, измените адрес плагина в списке расширений на `…/plugins/adaptive_subs.js?v=<новая версия>`.
   HTTP-кэши хранят ответы по полному адресу вместе со строкой запроса ([RFC 9111, §2](https://www.rfc-editor.org/rfc/rfc9111#section-2)),
   поэтому адрес с новым значением `?v=` не совпадёт с записью кэша для старого.

Если ваш сервер подключает плагины через свою конфигурацию, а не через список расширений Lampa, проверьте, как он их кэширует, —
это за пределами проекта и не проверялось.

## Откат

```sh
cd <PLUGINS_DIR>
sudo cp -a adaptive_subs.js.bak-<DATE> adaptive_subs.js
```
