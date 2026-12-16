// @plugin id=live_hid_keyboard name="Live HID Keyboard" version=1.0
// @description Используйте телефон как клавиатуру для ввода текста в реальном времени. author=User

function onLoad(api) {
    // Регистрируем карточку плагина в разделе Bluetooth/HID
    api.other.add({
        section: "bluetooth",
        title: "Live HID Keyboard",
        description: "Ввод текста в реальном времени через HID",
        icon: "keyboard",
        screen: "main",
        color: 0xFF4CAF50, // Зеленый цвет карточки
        order: 1
    });
}

function screen_main(ui, api, state) {
    return ui.scaffold({
        topBar: { title: "HID Клавиатура", showBack: true },
        content: ui.column({ padding: 16, spacing: 12, fillMaxSize: true }, [
            ui.text("Режим ввода текста", { style: "titleMedium" }),
            ui.text("Всё, что вы вводите в поле ниже, будет мгновенно передаваться на подключенное устройство.", { style: "bodySmall", color: "muted" }),
            
            // Текстовое поле ввода
            ui.textField({
                value: state.typedText || "",
                label: "Начните печатать здесь...",
                onChange: function(text) {
                    // Обновляем состояние текста
                    api.setState({ typedText: text });
                    
                    // Если нужно очищать поле после каждого символа, 
                    // чтобы оно работало бесконечно как поток букв:
                    if (text.length > 0) {
                        // Эмулируем задержку или сразу сбрасываем, 
                        // если Dolphy успевает отправить изменения на хост
                        api.setState({ typedText: "" });
                    }
                }
            }),

            ui.spacer(),

            // Дополнительные кнопки для управления
            ui.row({ spacing: 8 }, [
                ui.button({
                    text: "Очистить поле",
                    style: "outlined",
                    onClick: function() {
                        api.setState({ typedText: "" });
                        api.toast("Очищено");
                    }
                })
            ])
        ])
    });
}

// Опциональная очистка при выгрузке
function onUnload(api) {
    // Очистка ресурсов, если необходимо
}

