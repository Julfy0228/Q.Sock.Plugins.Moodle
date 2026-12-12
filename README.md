# Q.Sock.Plugins.Moodle

Серверный плагин Q.Sock и два PHP-плагина Moodle 4.5+. Moodle использует собственную БД (MariaDB или другую поддерживаемую СУБД) и общается с Q.Sock через подписанные HTTPS/JSON-запросы. Серверный модуль использует SQLite Q.Sock, собственные таблицы и историю миграций.

[Руководство по Plugin API](https://github.com/Julfy0228/Q.Sock/blob/next/PLUGINS.md).

## Сборка

Нужен .NET 10 SDK. Плагин развивается в `main` для ветки `next` Q.Sock, а не для старого `master`. Скачайте `Q.Sock.Shared.dll` из [Shared 0.2.0](https://github.com/Julfy0228/Q.Sock/releases/tag/shared/v0.2.0) и положите её в `dependencies/`. Совместимый сервер: [Q.Sock 0.3.1](https://github.com/Julfy0228/Q.Sock/releases/tag/server/v0.3.1).

```sh
dotnet build Moodle/Moodle.csproj -c Release
```

Сборка не требует исходников сервера. Для тестов нужен checkout Q.Sock в _qsock/ (тот же коммит, из которого получена Shared.dll):

```sh
dotnet test Moodle.Tests/Moodle.Tests.csproj -c Release
```

Пути можно переопределить свойствами QSockSharedDll и QSockServerProject. CI фиксирует опубликованный Shared `shared/v0.2.0` и проверяет сервер из того же тега; для ручного запуска можно выбрать другой совместимый Shared 0.2.x. Параметр `MoodleVersion` меняет версию только плагина, не версию Shared или сервера.

## Установка

1. Скопируйте Moodle-<version>.dll в Plugins сервера Q.Sock (удалите старую версию), в instance.json задайте Modules:moodle:SiteId и Modules:moodle:SharedSecret (не менее 32 байт), перезапустите сервер. Эти параметры также доступны в разделе «Плагины» админки Q.Sock; секрет не возвращается в открытом виде.
2. Установите в Moodle сначала local_qsock-<version>.zip, затем mod_qsock-<version>.zip. Настройте тот же ID и секрет, публичный HTTPS-адрес Q.Sock. При необходимости задайте отдельный внутренний HTTPS-адрес; Moodle должен разрешать адрес и доверять сертификату.
3. Добавьте элемент Q.Sock в курс, настройте cron Moodle. Для звонков требуется LiveKit.

Плагин поддерживает синхронизацию курсов, участников, комнат, одноразовые ссылки входа, группы/подгруппы, расписание, календарь и уведомления. Резервируйте SQLite перед обновлениями; удаление DLL не удаляет данные.

## Локальный стенд

Распакуйте Linux-релиз Q.Sock в artifacts/moodle-test/ (содержит server/), положите Moodle-<version>.dll в artifacts/moodle-test/Plugins/. PHP-плагины берутся из integrations/moodle/.

```sh
docker compose -f docker/compose.yaml up -d --build
```

Moodle: http://localhost:18091, Q.Sock: https://localhost:17246. Тестовые пользователи teacher и student, пароль Moodle-Test-Only!42 (только локальный стенд). Откройте «Семинар Q.Sock» в курсе «Курс Q.Sock». Для тестового браузера экспортируйте CA через docker compose -f docker/compose.yaml cp proxy:/tls/ca.crt ./artifacts/moodle-test/ca.crt. Остановка: docker compose -f docker/compose.yaml down.

## Релизы

Тег vX.Y.Z создаёт отдельный GitHub Release с Moodle-X.Y.Z.dll, local_qsock-<version>.zip и mod_qsock-<version>.zip. Версия сборки задаётся из тега. Если выбранный Shared — pre-release, Moodle также публикуется как pre-release. Совместимый тег Shared фиксируется в описании релиза и файле compatibility.txt.
