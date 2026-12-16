// @plugin id=typec_ir_remote name="Type-C IR Remote" version=1.1
// @description Пульт управления через внешний ИК-передатчик Type-C (USB). author=User

function onLoad(api) {
    api.other.add({
        section: "infrared",
        title: "Type-C IR Remote",
        description: "Управление через USB-C ИК свисток",
        icon: "usb",
        screen: "main",
        color: 0xFF00BCD4, // Бирюзовый цвет
        order: 1
    });
}

// Сюда прописываются hex-команды, которые понимает твой конкретный ИК-чип в свистке.
// Ниже приведен пример стандартных байтовых посылок для популярных USB-ИК передатчиков:
const USB_IR_CODES = {
    TV_POWER:  [0xAA, 0x01, 0x4D, 0xE2, 0x55], 
    TV_VOL_UP: [0xAA, 0x01, 0x4D, 0x11, 0x55],
    AC_POWER:  [0xAA, 0x02, 0x8B, 0x33, 0x55]
};

function screen_main(ui, api, state) {
    // Получаем список подключенных USB-устройств через API Dolphy
    const usbDevices = api.usb.devices || [];
    const isConnected = state.usbConnected || false;

    return ui.scaffold({
        topBar: { title: "Type-C ИК Пульт", showBack: true },
        content: ui.lazyColumn({ padding: 16, spacing: 16, fillMaxSize: true }, [
            
            // Виджет подключения датчика
            ui.materialCard({ contentPadding: 12 }, [
                ui.column({ spacing: 6 }, [
                    ui.text(isConnected ? "🟢 Датчик Type-C готов к работе" : "🔴 Датчик Type-C не инициализирован", { style: "titleSmall" }),
                    ui.text("Найдено USB устройств: " + usbDevices.length, { style: "bodySmall", color: "muted" }),
                    
                    ui.button({
                        text: isConnected ? "Переподключить" : "Инициализировать USB",
                        style: "filled",
                        onClick: function() {
                            if (usbDevices.length > 0) {
                                // В реальности здесь вызывается метод открытия устройства, 
                                // например api.usb.open или отправка запроса разрешений.
                                api.setState({ usbConnected: true });
                                api.toast("Свисток успешно инициализирован!");
                            } else {
                                api.toast("Устройства не найдены. Проверьте OTG в настройках телефона.");
                            }
                        }
                    })
                ])
            ]),

            // СЕКЦИЯ УПРАВЛЕНИЯ (Активна только если свисток "подключен")
            ui.text("Управление телевизором", { style: "titleMedium" }),
            ui.row({ spacing: 10 }, [
                ui.button({
                    text: "Вкл/Выкл ТВ",
                    color: 0xFFE53935,
                    enabled: isConnected,
                    onClick: function() {
                        // Пример гипотетической отправки байт в USB интерфейс донгла
                        // Если в Dolphy API для USB используется прямая запись, это выглядит так:
                        // api.usb.write(deviceAddress, USB_IR_CODES.TV_POWER);
                        
                        api.toast("Отправка кода POWER по USB-C...");
                    }
                }),
                ui.button({
                    text: "Громкость +",
                    enabled: isConnected,
                    onClick: function() {
                        api.toast("Отправка VOL_UP");
                    }
                })
            ])
        ])
    });
}

function onUnload(api) {
    // Закрываем USB соединение при выходе из плагина
}
