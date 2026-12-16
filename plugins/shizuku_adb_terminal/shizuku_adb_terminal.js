// @plugin id=shizuku_adb_terminal name="Shizuku ADB Terminal" version=1.0 description="Терминал shell/ADB через Shizuku" author=Dolphy

function onLoad(api) {
  api.other.add({
    section: "plugins",
    title: "Shizuku ADB Terminal",
    description: "Красивый shell-терминал через Shizuku",
    icon: "terminal",
    screen: "main",
    color: 0xFF00E676
  });
  api.settings.addSection({
    title: "Shizuku Terminal",
    items: [
      { type: "switch", key: "clear_on_run", title: "Очищать лог перед командой", value: false },
      { type: "switch", key: "append_prompt", title: "Показывать $ команду", value: true },
      { type: "nav", title: "Открыть терминал", icon: "terminal", screen: "main" }
    ]
  });
}

function statusLine(api) {
  var ok = api.shizuku.available();
  var perm = api.shizuku.hasPermission();
  if (!ok) return { title: "Shizuku не запущен", sub: "Откройте приложение Shizuku и запустите сервис", color: "#FF5252", ready: false };
  if (!perm) return { title: "Нужно разрешение", sub: "Нажмите «Запросить доступ»", color: "#FFAB40", ready: false };
  return { title: "Shizuku готов", sub: "ADB-уровень shell · команды выполняются от shell", color: "#69F0AE", ready: true };
}

function runCmd(api, state, cmd) {
  cmd = (cmd || "").trim();
  if (!cmd) {
    api.toast("Введите команду");
    return;
  }
  var clearOnRun = api.prefs.get("clear_on_run", false);
  var showPrompt = api.prefs.get("append_prompt", true);
  var log = clearOnRun ? "" : (state.log || "");
  if (showPrompt) {
    log = (log ? log + "\n\n" : "") + "$ " + cmd + "\n";
  } else if (log) {
    log = log + "\n";
  }
  var hist = state.history || [];
  if (hist.length === 0 || hist[hist.length - 1] !== cmd) {
    hist = hist.concat([cmd]).slice(-30);
  }
  api.setState({ log: log, running: true, history: hist, cmd: cmd });

  api.shizuku.exec(cmd, function (r) {
    var body = "";
    if (r && typeof r === "object") {
      if (r.out) body += r.out;
      if (r.err) body += (body ? "\n" : "") + r.err;
      body += (body ? "\n" : "") + "[exit " + (r.code != null ? r.code : "?") + (r.via ? " · " + r.via : "") + "]";
    } else {
      body = String(r);
    }
    var prev = api.getState().log || log;
    api.setState({ log: prev + body, running: false });
  });
}

function screen_main(ui, api, state) {
  var st = statusLine(api);
  var cmd = state.cmd != null ? state.cmd : "id";
  var log = state.log || "Добро пожаловать в Shizuku ADB Terminal.\nЗапросите разрешение и введите команду.\n";
  var running = !!state.running;
  var history = state.history || [];

  var presets = [
    { t: "id", c: "id" },
    { t: "whoami", c: "whoami" },
    { t: "model", c: "getprop ro.product.model" },
    { t: "android", c: "getprop ro.build.version.release" },
    { t: "wifi", c: "cmd wifi status" },
    { t: "ip", c: "ip addr show wlan0" },
    { t: "pm list", c: "pm list packages -3 | head -n 40" },
    { t: "dumpsys bat", c: "dumpsys battery" },
    { t: "settings", c: "settings list system | head -n 30" },
    { t: "df", c: "df -h" }
  ];

  return ui.scaffold({
    topBar: {
      title: "ADB Terminal",
      showBack: true,
      actions: [
        {
          icon: "refresh",
          onClick: function () {
            api.setState({ _tick: Date.now() });
            api.toast(statusLine(api).title);
          }
        }
      ]
    },
    content: ui.column({ padding: 16, spacing: 12, fillMaxSize: true }, [
      // Status hero card
      ui.materialCard({ contentPadding: 16 }, [
        ui.row({ spacing: 12 }, [
          ui.icon({ name: "security", size: 28, tint: st.color }),
          ui.column({ spacing: 2 }, [
            ui.text(st.title, { style: "titleMedium" }),
            ui.text(st.sub, { style: "bodySmall", color: "muted" })
          ])
        ]),
        ui.spacer({ height: 12 }),
        ui.row({ spacing: 8 }, [
          ui.button({
            text: st.ready ? "Готово" : "Запросить доступ",
            style: st.ready ? "tonal" : "filled",
            enabled: !st.ready || true,
            onClick: function () {
              if (!api.shizuku.available()) {
                api.toast("Запустите Shizuku");
                return;
              }
              if (!api.shizuku.hasPermission()) {
                api.shizuku.requestPermission();
                api.toast("Подтвердите в Shizuku");
              } else {
                api.toast("Разрешение уже есть");
              }
              api.setState({ _tick: Date.now() });
            }
          }),
          ui.button({
            text: "Очистить лог",
            style: "outlined",
            onClick: function () { api.setState({ log: "" }); }
          })
        ])
      ]),

      // Command input card
      ui.materialCard({ contentPadding: 16 }, [
        ui.text("Команда", { style: "labelMedium", color: "muted" }),
        ui.spacer({ height: 8 }),
        ui.textField({
          value: cmd,
          label: "shell / adb-like",
          singleLine: true,
          onChange: function (v) { api.setState({ cmd: v }); }
        }),
        ui.spacer({ height: 12 }),
        ui.row({ spacing: 8 }, [
          ui.button({
            text: running ? "Выполняется…" : "▶  Выполнить",
            style: "material",
            fillMaxWidth: true,
            enabled: !running,
            onClick: function () { runCmd(api, api.getState(), cmd); }
          })
        ])
      ]),

      // Presets
      ui.text("Быстрые команды", { style: "labelMedium", color: "muted" }),
      ui.row({ spacing: 6 },
        presets.slice(0, 5).map(function (p) {
          return ui.chip({
            text: p.t,
            onClick: function () {
              api.setState({ cmd: p.c });
              runCmd(api, api.getState(), p.c);
            }
          });
        })
      ),
      ui.row({ spacing: 6 },
        presets.slice(5).map(function (p) {
          return ui.chip({
            text: p.t,
            onClick: function () {
              api.setState({ cmd: p.c });
              runCmd(api, api.getState(), p.c);
            }
          });
        })
      ),

      // History
      history.length > 0 ? ui.text("История", { style: "labelMedium", color: "muted" }) : ui.spacer({ height: 0 }),
      history.length > 0 ? ui.row({ spacing: 6 },
        history.slice().reverse().slice(0, 6).map(function (h) {
          var short = h.length > 18 ? h.slice(0, 16) + "…" : h;
          return ui.chip({
            text: short,
            onClick: function () {
              api.setState({ cmd: h });
            }
          });
        })
      ) : ui.spacer({ height: 0 }),

      // Output
      ui.row({ spacing: 8 }, [
        ui.text("Вывод", { style: "labelMedium", color: "muted" }),
        running ? ui.circularProgress({}) : ui.spacer({ width: 0 })
      ]),
      running ? ui.linearProgress({}) : ui.spacer({ height: 0 }),
      ui.logPanel({ text: log, maxHeight: 320 }),

      ui.materialCard({ contentPadding: 12 }, [
        ui.text("Подсказка", { style: "labelSmall", color: "muted" }),
        ui.spacer({ height: 4 }),
        ui.text(
          "Команды идут через Shizuku (как adb shell). Примеры: pm, am, cmd, settings, dumpsys, getprop, ip.",
          { style: "bodySmall", color: "muted" }
        )
      ])
    ])
  });
}
