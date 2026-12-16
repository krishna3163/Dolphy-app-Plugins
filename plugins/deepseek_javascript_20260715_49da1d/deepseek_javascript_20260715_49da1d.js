// @plugin id=masturbation_game name="Игра: Ритм" version=1.0
// @description Интерактивная игра на ритм и скорость author=DCA

var gameLoop = null;
var staminaTimer = null;

function onLoad(api) {
  api.other.add({
    section: "plugins",
    title: "🎮 Ритм-игра",
    description: "Игра на скорость и ритм",
    icon: "speed",
    screen: "main",
    color: 0xFFFF4081
  });
}

function screen_main(ui, api, state) {
  if (!state._init) {
    api.setState({
      _init: true,
      score: 0,
      streak: 0,
      maxStreak: 0,
      level: 1,
      stamina: 100,
      isPlaying: false,
      lastTapTime: 0,
      perfectCount: 0,
      goodCount: 0,
      missCount: 0,
      totalTaps: 0,
      comboMultiplier: 1,
      logs: "🎮 Игра загружена\n"
    });
  }

  function addLog(text) {
    var s = api.getState();
    var t = new Date().toLocaleTimeString();
    s.logs = "[" + t + "] " + text + "\n" + s.logs;
    if (s.logs.length > 600) s.logs = s.logs.substring(0, 600);
    api.setState(s);
  }

  function startGame() {
    try {
      if (gameLoop) {
        clearInterval(gameLoop);
        gameLoop = null;
      }
      if (staminaTimer) {
        clearInterval(staminaTimer);
        staminaTimer = null;
      }

      var s = api.getState();
      s.isPlaying = true;
      s.score = 0;
      s.streak = 0;
      s.maxStreak = 0;
      s.level = 1;
      s.stamina = 100;
      s.perfectCount = 0;
      s.goodCount = 0;
      s.missCount = 0;
      s.totalTaps = 0;
      s.comboMultiplier = 1;
      s.lastTapTime = 0;
      api.setState(s);

      addLog("▶️ Игра запущена");
      api.toast("🎮 Игра началась! Тапайте в ритм");

      // Таймер восстановления выносливости
      staminaTimer = setInterval(function() {
        var st = api.getState();
        if (st.isPlaying && st.stamina < 100) {
          st.stamina = Math.min(100, st.stamina + 1);
          api.setState(st);
        }
      }, 500);

      // Проверка простоя (потеря ритма)
      gameLoop = setInterval(function() {
        var st = api.getState();
        if (st.isPlaying) {
          var now = Date.now();
          if (st.lastTapTime > 0 && (now - st.lastTapTime) > 3000) {
            if (st.streak > 0) {
              addLog("💤 Потеря ритма! Стрик сброшен");
              st.streak = 0;
              st.comboMultiplier = 1;
              api.setState(st);
            }
          }
          // Постепенное снижение выносливости при бездействии
          if (st.stamina > 0 && (now - st.lastTapTime) > 2000) {
            st.stamina = Math.max(0, st.stamina - 0.5);
            api.setState(st);
          }
        }
      }, 1000);

    } catch(e) {
      addLog("❌ " + e.message);
    }
  }

  function stopGame() {
    try {
      if (gameLoop) {
        clearInterval(gameLoop);
        gameLoop = null;
      }
      if (staminaTimer) {
        clearInterval(staminaTimer);
        staminaTimer = null;
      }
      var s = api.getState();
      s.isPlaying = false;
      api.setState(s);
      addLog("⏹️ Игра остановлена");
      api.toast("⏹️ Игра остановлена");
    } catch(e) {
      addLog("❌ " + e.message);
    }
  }

  function tapAction() {
    try {
      var s = api.getState();
      if (!s.isPlaying) {
        api.toast("⚠️ Сначала запустите игру");
        return;
      }
      if (s.stamina <= 0) {
        api.toast("💤 Нет выносливости! Отдохните");
        return;
      }

      var now = Date.now();
      var timeSinceLast = s.lastTapTime > 0 ? now - s.lastTapTime : 0;
      s.lastTapTime = now;
      s.totalTaps += 1;

      // Оценка точности (идеальный интервал ~300-600ms)
      var perfect = false;
      var good = false;

      if (timeSinceLast > 0) {
        if (timeSinceLast >= 200 && timeSinceLast <= 700) {
          perfect = true;
        } else if (timeSinceLast > 700 && timeSinceLast <= 1200) {
          good = true;
        } else if (timeSinceLast > 1200) {
          // Слишком медленно — сброс стрика, но очки за попадание
          s.streak = 0;
          s.comboMultiplier = 1;
          addLog("🐢 Медленно! Стрик сброшен");
        }
      } else {
        // Первый тап всегда идеальный
        perfect = true;
      }

      // Расход выносливости
      var staminaCost = 2;
      if (perfect) staminaCost = 1;
      s.stamina = Math.max(0, s.stamina - staminaCost);

      // Начисление очков
      var points = 0;
      if (perfect) {
        s.perfectCount += 1;
        s.streak += 1;
        if (s.streak > s.maxStreak) s.maxStreak = s.streak;
        // Множитель комбо каждые 5 стриков
        s.comboMultiplier = 1 + Math.floor(s.streak / 10);
        points = 10 * s.comboMultiplier;
        addLog("💯 PERFECT! +" + points + " очков (x" + s.comboMultiplier + ")");
        api.toast("💯 PERFECT!");
      } else if (good) {
        s.goodCount += 1;
        s.streak += 1;
        if (s.streak > s.maxStreak) s.maxStreak = s.streak;
        s.comboMultiplier = 1 + Math.floor(s.streak / 10);
        points = 5 * s.comboMultiplier;
        addLog("👍 GOOD +" + points + " очков (x" + s.comboMultiplier + ")");
        api.toast("👍 GOOD");
      } else {
        s.missCount += 1;
        s.streak = 0;
        s.comboMultiplier = 1;
        points = 1;
        addLog("❌ MISS +1 очко");
        api.toast("❌ MISS");
      }

      s.score += points;

      // Повышение уровня каждые 100 очков
      var newLevel = Math.floor(s.score / 100) + 1;
      if (newLevel > s.level) {
        s.level = newLevel;
        addLog("⬆️ Уровень " + newLevel + " достигнут!");
        api.toast("🌟 Уровень " + newLevel + "!");
      }

      api.setState(s);

      // Вибрация при идеальном попадании
      if (perfect && api.vibrator) {
        try { api.vibrator.vibrate(50); } catch(e) {}
      }

    } catch(e) {
      addLog("❌ " + e.message);
    }
  }

  function resetGame() {
    try {
      stopGame();
      var s = api.getState();
      s.score = 0;
      s.streak = 0;
      s.maxStreak = 0;
      s.level = 1;
      s.stamina = 100;
      s.perfectCount = 0;
      s.goodCount = 0;
      s.missCount = 0;
      s.totalTaps = 0;
      s.comboMultiplier = 1;
      s.lastTapTime = 0;
      api.setState(s);
      addLog("🔄 Игра сброшена");
      api.toast("🔄 Сброшено");
    } catch(e) {
      addLog("❌ " + e.message);
    }
  }

  var state = api.getState();

  return ui.scaffold({
    topBar: { title: "🎮 Ритм-игра", showBack: true },
    content: ui.lazyColumn({ padding: 16, spacing: 12 }, [

      ui.materialCard({ padding: 12, spacing: 4 }, [
        ui.text("📊 Статистика", { style: "titleMedium" }),
        ui.text("Очки: " + state.score, { style: "headlineMedium", color: "primary" }),
        ui.text("Уровень: " + state.level, { style: "bodySmall" }),
        ui.text("Стрик: " + state.streak + " (макс: " + state.maxStreak + ")", { style: "bodySmall" }),
        ui.text("Множитель: x" + state.comboMultiplier, { style: "bodySmall", color: "success" }),
        ui.text("Выносливость: " + Math.round(state.stamina) + "%", { style: "bodySmall" }),
        ui.progress({ value: state.stamina / 100, color: state.stamina > 50 ? 0xFF4CAF50 : 0xFFF44336 })
      ]),

      ui.materialCard({ padding: 8, spacing: 4 }, [
        ui.text("🎯 Точность", { style: "titleSmall" }),
        ui.row({ spacing: 8 }, [
          ui.text("💯 PERFECT: " + state.perfectCount, { style: "bodySmall", color: "success" }),
          ui.text("👍 GOOD: " + state.goodCount, { style: "bodySmall", color: "warning" }),
          ui.text("❌ MISS: " + state.missCount, { style: "bodySmall", color: "error" })
        ])
      ]),

      ui.row({ spacing: 8 }, [
        ui.button({
          text: state.isPlaying ? "⏹️ Стоп" : "▶️ Играть",
          style: "filled",
          color: state.isPlaying ? 0xFFF44336 : 0xFF4CAF50,
          flex: 1,
          onClick: function() {
            if (state.isPlaying) {
              stopGame();
            } else {
              startGame();
            }
          }
        }),
        ui.button({
          text: "🔄 Сброс",
          style: "outlined",
          flex: 1,
          color: 0xFFFF9800,
          onClick: resetGame
        })
      ]),

      // Большая кнопка для тапов
      ui.button({
        text: "👆 ТАП!",
        style: "filled",
        fillMaxWidth: true,
        color: 0xFFFF4081,
        height: 80,
        onClick: tapAction
      }),

      ui.divider(),

      ui.row({ spacing: 8 }, [
        ui.text("📜 Логи", { style: "titleMedium" }),
        ui.button({
          text: "🗑️",
          style: "text",
          color: 0xFFF44336,
          onClick: function() {
            var s = api.getState();
            s.logs = "✅ Логи очищены\n";
            api.setState(s);
          }
        })
      ]),

      ui.materialCard({ padding: 8, maxHeight: 120 }, [
        ui.text(state.logs || "Нет событий", {
          style: "bodySmall",
          color: "muted",
          maxLines: 10
        })
      ])

    ])
  });
}

function onUnload(api) {
  try {
    if (gameLoop) {
      clearInterval(gameLoop);
      gameLoop = null;
    }
    if (staminaTimer) {
      clearInterval(staminaTimer);
      staminaTimer = null;
    }
    api.toast("🎮 Игра выгружена");
  } catch(e) {}
}