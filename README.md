# Полевой журнал

Фанатский справочник по Escape from Tarkov: карты, квесты, барахолка, убежище, ключи, патроны, боссы, крафт и бартер.

Сборка и сервер не нужны: это обычные файлы. Чтобы посмотреть сайт на своём компьютере, распакуйте архив и откройте `index.html`.

## Как выложить на GitHub Pages (бесплатно)

1. Зарегистрируйтесь на github.com и создайте репозиторий (New repository), тип **Public**, например `tarkov`.
2. На странице репозитория нажмите **uploading an existing file** и перетащите всё содержимое папки `site`: `index.html` и папки `css`, `js`, `maps`. Нажмите **Commit changes**.
3. Откройте **Settings → Pages**. В разделе Branch выберите `main` и папку `/ (root)`, нажмите **Save**.
4. Через несколько минут сайт откроется по адресу `https://ВАШ-ЛОГИН.github.io/tarkov/`.

Чтобы обновить сайт, загрузите изменённые файлы тем же способом.

## Файлы

- `js/app.js`: страницы сайта
- `season.json`: тексты о текущем сезоне, их можно менять без правки кода
- `js/data.js`: загрузка данных и расчёт изменения цены за 24 часа
- `js/mapview.js`: карта (масштаб, перетаскивание, метки)
- `js/maps-config.js`: привязка карт к координатам игры
- `css/style.css`: оформление

## Источники и лицензии

- Данные и цены: открытый JSON API сообщества [tarkov.dev](https://tarkov.dev/api).
- Параметры карт: [the-hideout/tarkov-dev](https://github.com/the-hideout/tarkov-dev), MIT, Copyright (c) 2019 Oskar Risberg.
- Схемы в папке `maps`: [tarkov-dev-svg-maps](https://github.com/the-hideout/tarkov-dev-svg-maps), автор Shebuka, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ru). Изменение: этажи разделены на отдельные файлы. Лицензия запрещает коммерческое использование, а авторы отдельно запрещают использовать схемы в читах.
- Игра и её материалы принадлежат Battlestate Games. Сайт с ней не связан.
