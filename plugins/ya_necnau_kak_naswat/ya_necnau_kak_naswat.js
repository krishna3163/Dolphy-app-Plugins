// @plugin id=device_commander_telegram name="Device Commander" version=1.0
// @description Управление телефоном через Telegram-бота. author=Gothbreach

var botToken = "";
var chatId = "";
var isPolling = false;

function onLoad(api) {
  api.other.add({
    section: "plugins",
    title: "Device Commander",
    description: "Управление через Telegram",
    icon: "extension",
    screen: "main",
    color: 0xFF0088CC,
    order: 1
  });
}

function screen_main(ui, api, state) {
  var token = state.token || "";
  var chat = state.chat || "";
  var log = state.log || "Введите токен и ID чата";

  return ui.scaffold({
    topBar: { title: "📡 Device Commander", showBack: true },
    content: ui.lazyColumn({ padding: 16, spacing: 14 }, [
      ui.materialCard({ contentPadding: 16 }, [
        ui.text("📡 Device Commander", { style: "titleLarge", color: 0xFF0088CC }),
        ui.text("Управление телефоном через Telegram", { style: "bodyMedium", color: "muted" }),
        ui.divider({ margin: 12 }),
        ui.textField({
          value: token,
          label: "Токен бота (@BotFather)",
          onChange: function(v) { api.setState({ token: v }); }
        }),
        ui.textField({
          value: chat,
          label: "ID чата (@userinfobot)",
          onChange: function(v) { api.setState({ chat: v }); }
        }),
        ui.button({
          text: "✅ Сохранить и запустить",
          style: "filled",
          fillMaxWidth: true,
          onClick: function() {
            botToken = token;
            chatId = chat;
            api.setState({ log: "✅ Настройки сохранены" });
            api.toast("✅ Сохранено");
            if (!isPolling) startPolling(api);
          }
        }),
        ui.button({
          text: "⏹️ Остановить бота",
          style: "outlined",
          fillMaxWidth: true,
          onClick: function() {
            if (isPolling) {
              isPolling = false;
              api.setState({ log: "⏹️ Бот остановлен" });
              api.toast("⏹️ Остановлен");
            }
          }
        })
      ]),

      ui.materialCard({ contentPadding: 16 }, [
        ui.text("📋 Команды", { style: "titleSmall" }),
        ui.text("/status — состояние устройства", { style: "bodySmall", color: "muted" }),
        ui.text("/screenshot — скриншот", { style: "bodySmall", color: "muted" }),
        ui.text("/volume up/down — громкость", { style: "bodySmall", color: "muted" }),
        ui.text("/home, /back, /lock — навигация", { style: "bodySmall", color: "muted" }),
        ui.text("/app <имя> — открыть приложение", { style: "bodySmall", color: "muted" }),
        ui.text("/shell <команда> — shell-команда", { style: "bodySmall", color: "muted" }),
        ui.text("/reboot, /shutdown — питание", { style: "bodySmall", color: "muted" })
      ]),

      ui.materialCard({ contentPadding: 16 }, [
        ui.text("📋 Лог", { style: "titleSmall" }),
        ui.text(log, { style: "bodySmall", color: "muted", maxLines: 10 })
      ])
    ])
  });
}

function startPolling(api) {
  if (isPolling) return;
  isPolling = true;
  api.setState({ log: "📡 Бот запущен. Ожидание команд..." });
  pollUpdates(api);
}

function pollUpdates(api) {
  if (!isPolling) return;

  var url = "https://api.telegram.org/bot" + botToken + "/getUpdates";
  var offset = api.getState().offset || 0;

  api.net.http("GET", url + "?offset=" + offset + "&timeout=30", null, null, function(resp) {
    if (resp && resp.code === 200) {
      try {
        var data = JSON.parse(resp.body);
        if (data.result && data.result.length > 0) {
          for (var i = 0; i < data.result.length; i++) {
            var update = data.result[i];
            var message = update.message;
            if (message && message.text && message.chat.id == chatId) {
              processCommand(api, message.text, message.chat.id);
            }
            if (update.update_id) {
              api.setState({ offset: update.update_id + 1 });
            }
          }
        }
      } catch(e) {}
    }
    setTimeout(function() { pollUpdates(api); }, 1000);
  });
}

function processCommand(api, text, chat) {
  var cmd = text.trim().toLowerCase();

  if (cmd === "/status") {
    sendStatus(api, chat);
  } else if (cmd === "/screenshot") {
    sendScreenshot(api, chat);
  } else if (cmd === "/volume up") {
    execKey(api, 24);
    sendTelegram(api, "🔊 Громкость +", chat);
  } else if (cmd === "/volume down") {
    execKey(api, 25);
    sendTelegram(api, "🔉 Громкость -", chat);
  } else if (cmd === "/home") {
    execKey(api, 3);
    sendTelegram(api, "🏠 Домой", chat);
  } else if (cmd === "/back") {
    execKey(api, 4);
    sendTelegram(api, "🔙 Назад", chat);
  } else if (cmd === "/lock") {
    execKey(api, 26);
    sendTelegram(api, "🔒 Блокировка", chat);
  } else if (cmd === "/reboot") {
    sendTelegram(api, "🔄 Перезагрузка...", chat);
    execReboot(api);
  } else if (cmd === "/shutdown") {
    sendTelegram(api, "⏻ Выключение...", chat);
    execShutdown(api);
  } else if (cmd.startsWith("/app ")) {
    var pkg = cmd.substring(5).trim();
    openApp(api, pkg);
    sendTelegram(api, "📱 Открыто: " + pkg, chat);
  } else if (cmd.startsWith("/shell ")) {
    var shellCmd = cmd.substring(7).trim();
    execShell(api, shellCmd, chat);
  } else if (cmd === "/help") {
    sendHelp(api, chat);
  } else {
    sendTelegram(api, "❌ Неизвестная команда. Напиши /help", chat);
  }
}

function sendStatus(api, chat) {
  var battery = api.device.battery();
  var model = api.device.info ? api.device.info().model : "N/A";
  var status = "📊 Статус устройства:\n";
  status += "📱 Модель: " + model + "\n";
  status += "🔋 Батарея: " + (battery ? battery.level + "%" : "N/A") + "\n";
  status += "🔌 Зарядка: " + (battery ? (battery.charging ? "Да" : "Нет") : "N/A") + "\n";
  sendTelegram(api, status, chat);
}

function sendScreenshot(api, chat) {
  var path = "/sdcard/telegram_screen.png";
  if (api.shizuku && api.shizuku.available() && api.shizuku.hasPermission()) {
    api.shizuku.exec("screencap -p " + path, function(r) {
      if (r.code === 0) {
        sendPhoto(api, path, chat);
      } else {
        sendTelegram(api, "❌ Ошибка скриншота", chat);
      }
    });
  } else {
    sendTelegram(api, "❌ Shizuku не активен", chat);
  }
}

function sendTelegram(api, text, chat) {
  var url = "https://api.telegram.org/bot" + botToken + "/sendMessage";
  var payload = { chat_id: chat, text: text };
  api.net.http("POST", url, JSON.stringify(payload), {
    "Content-Type": "application/json"
  }, function(resp) {});
}

function sendPhoto(api, path, chat) {
  try {
    var base64 = api.files.readBase64(path);
    if (base64) {
      var url = "https://api.telegram.org/bot" + botToken + "/sendPhoto";
      var payload = {
        chat_id: chat,
        photo: "data:image/png;base64," + base64,
        caption: "📸 Скриншот"
      };
      api.net.http("POST", url, JSON.stringify(payload), {
        "Content-Type": "application/json"
      }, function(resp) {});
    }
  } catch(e) {}
}

function sendHelp(api, chat) {
  var help = "📋 Доступные команды:\n";
  help += "/status — состояние устройства\n";
  help += "/screenshot — скриншот\n";
  help += "/volume up/down — громкость\n";
  help += "/home, /back, /lock — навигация\n";
  help += "/app <имя> — открыть приложение\n";
  help += "/shell <команда> — shell-команда\n";
  help += "/reboot — перезагрузка\n";
  help += "/shutdown — выключение\n";
  help += "/help — эта справка";
  sendTelegram(api, help, chat);
}

function execKey(api, code) {
  if (api.shizuku && api.shizuku.available() && api.shizuku.hasPermission()) {
    api.shizuku.exec("input keyevent " + code);
  }
}

function execReboot(api) {
  if (api.shizuku && api.shizuku.available() && api.shizuku.hasPermission()) {
    api.shizuku.exec("reboot");
  }
}

function execShutdown(api) {
  if (api.shizuku && api.shizuku.available() && api.shizuku.hasPermission()) {
    api.shizuku.exec("reboot -p");
  }
}

function openApp(api, pkg) {
  if (api.shizuku && api.shizuku.available() && api.shizuku.hasPermission()) {
    api.shizuku.exec("am start -n " + pkg + "/.Main");
  }
}

function execShell(api, cmd, chat) {
  if (api.shizuku && api.shizuku.available() && api.shizuku.hasPermission()) {
    api.shizuku.exec(cmd, function(r) {
      var out = r.out || r.err || "✅ Выполнено";
      sendTelegram(api, "📟 Результат:\n" + out.substring(0, 500), chat);
    });
  } else {
    sendTelegram(api, "❌ Shizuku не активен", chat);
  }
}

function onUnload(api) {
  isPolling = false;
}