// @plugin id=tg_bot_manager name="Telegram Bot Manager" version=1.2
// @description Управление Telegram-ботом, загрузка Python-скриптов и команд с подсказками.
// author=uAI

function onLoad(api) {
    api.other.add({
        section: "plugins",
        title: "Telegram Bot Manager Pro",
        description: "Панель управления Telegram-ботом и загрузка Python-скриптов",
        icon: "smart_toy",
        screen: "main",
        color: 0xFF00E676,
        order: 1
    });
}

function screen_main(ui, api, state) {
    if (!state.token) state.token = "";
    if (!state.username) state.username = "";
    if (!state.serverUrl) state.serverUrl = "https://your-python-hosting.com/api";
    if (!state.scriptName) state.scriptName = "bot_script.py";
    if (!state.scriptCode) state.scriptCode = "import telebot\n# Ваш Python код";
    if (!state.commandName) state.commandName = "/start";
    if (!state.commandReply) state.commandReply = "Привет! Я запущен!";

    return ui.scaffold({
        topBar: { title: "🤖 Bot Manager Pro", showBack: true },
        content: ui.lazyColumn({ padding: 16, spacing: 18 }, [
            
            // СЕКЦИЯ 1: АВТОРИЗАЦИЯ
            ui.materialCard({ contentPadding: 20 }, [
                ui.text("🔑 Авторизация и Сервер", { style: "titleLarge" }),
                
                ui.text("💡 Юзернейм вашего бота в Telegram:", { style: "bodySmall" }),
                ui.textField(state.username, {
                    placeholder: "@username_бота",
                    onValueChange: function(val) {
                        state.username = val;
                        api.setState(state);
                    }
                }),
                
                ui.text("💡 Токен, полученный от @BotFather:", { style: "bodySmall" }),
                ui.textField(state.token, {
                    placeholder: "HTTP API Token",
                    onValueChange: function(val) {
                        state.token = val;
                        api.setState(state);
                    }
                }),
                
                ui.text("💡 URL-адрес удаленного сервера/хостинга для скриптов Python:", { style: "bodySmall" }),
                ui.textField(state.serverUrl, {
                    placeholder: "http://192.168.1.100:5000",
                    onValueChange: function(val) {
                        state.serverUrl = val;
                        api.setState(state);
                    }
                }),
                
                ui.button("💾 Сохранить конфигурацию", {
                    onClick: function() {
                        if (api.files && api.files.write) {
                            var config = {
                                token: state.token,
                                username: state.username,
                                serverUrl: state.serverUrl
                            };
                            api.files.write("tg_bot_config.json", JSON.stringify(config));
                            api.toast("Данные успешно сохранены на устройство!");
                        } else {
                            api.toast("Доступ к файлам устройства ограничен");
                        }
                    }
                })
            ]),

            // СЕКЦИЯ 2: ЗАГРУЗКА СКРИПТА
            ui.materialCard({ contentPadding: 20 }, [
                ui.text("🐍 Загрузка Python скрипта", { style: "titleLarge" }),
                
                ui.text("💡 Имя файла, под которым скрипт сохранится на сервере:", { style: "bodySmall" }),
                ui.textField(state.scriptName, {
                    placeholder: "main.py",
                    onValueChange: function(val) {
                        state.scriptName = val;
                        api.setState(state);
                    }
                }),
                
                ui.text("💡 Исходный код исполняемого скрипта Python:", { style: "bodySmall" }),
                ui.textField(state.scriptCode, {
                    placeholder: "import telebot...",
                    singleLine: false,
                    onValueChange: function(val) {
                        state.scriptCode = val;
                        api.setState(state);
                    }
                }),
                
                ui.button("🚀 Загрузить и запустить код", {
                    onClick: function() {
                        if (!state.serverUrl || !state.token) {
                            api.toast("Заполните настройки авторизации и URL сервера!");
                            return;
                        }

                        if (api.net && api.net.http && api.net.http.post) {
                            var payload = {
                                token: state.token,
                                username: state.username,
                                filename: state.scriptName,
                                code: state.scriptCode
                            };

                            api.net.http.post(state.serverUrl + "/upload-script", JSON.stringify(payload), {
                                "Content-Type": "application/json"
                            }, function(response, err) {
                                if (err) {
                                    api.toast("Ошибка сети: " + err);
                                } else {
                                    api.toast("Скрипт успешно отправлен на хостинг!");
                                }
                            });
                        } else {
                            api.toast("Запросы по сети недоступны на этом устройстве");
                        }
                    }
                })
            ]),

            // СЕКЦИЯ 3: БЫСТРЫЕ КОМАНДЫ
            ui.materialCard({ contentPadding: 20 }, [
                ui.text("⚡ Быстрые команды", { style: "titleLarge" }),
                
                ui.text("💡 Название команды, которую будет распознавать бот:", { style: "bodySmall" }),
                ui.textField(state.commandName, {
                    placeholder: "/help",
                    onValueChange: function(val) {
                        state.commandName = val;
                        api.setState(state);
                    }
                }),
                
                ui.text("💡 Текстовый ответ, который отправит бот на эту команду:", { style: "bodySmall" }),
                ui.textField(state.commandReply, {
                    placeholder: "Ваш текст ответа...",
                    onValueChange: function(val) {
                        state.commandReply = val;
                        api.setState(state);
                    }
                }),
                
                ui.button("➕ Зарегистрировать команду", {
                    onClick: function() {
                        if (!state.serverUrl || !state.token) {
                            api.toast("Заполните настройки авторизации и URL сервера!");
                            return;
                        }

                        if (api.net && api.net.http && api.net.http.post) {
                            var commandPayload = {
                                token: state.token,
                                command: state.commandName,
                                response: state.commandReply
                            };

                            api.net.http.post(state.serverUrl + "/add-command", JSON.stringify(commandPayload), {
                                "Content-Type": "application/json"
                            }, function(response, err) {
                                if (err) {
                                    api.toast("Не удалось отправить команду: " + err);
                                } else {
                                    api.toast("Команда успешно добавлена!");
                                }
                            });
                        }
                    }
                })
            ])
        ])
    });
}

function onUnload(api) {
    // Очистка при отключении плагина
}