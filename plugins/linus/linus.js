// @plugin id=linus_torvalds_show name="Линус Торвальдс" version=1.0
// @description Показывает фото Линуса при запуске author=Няшк

function onLoad(api) {
    try {
        api.other.add({
            section: "plugins",
            title: "🐧 Линус Торвальдс",
            description: "Показывает фото создателя Linux",
            icon: "image",
            screen: "main",
            color: 0xFF4CAF50
        });
    } catch(e) {}
}

function screen_main(ui, api, state) {
    // Инициализация
    if (!state._init) {
        api.setState({
            _init: true,
            imageUrl: "https://ibb.co/KvqFR6q"
        });
    }

    var s = api.getState();

    return ui.scaffold({
        topBar: { 
            title: "🐧 Линус Торвальдс", 
            showBack: true 
        },
        content: ui.column({ padding: 16, spacing: 12, fillMaxSize: true }, [

            ui.text("Создатель Linux и Git", { style: "titleMedium" }),

            ui.webView({
                url: s.imageUrl,
                fillMaxWidth: true,
                height: 400
            }),

            ui.text("Линус Бенедикт Торвальдс", { style: "bodyMedium" }),
            ui.text("Родился: 28 декабря 1969", { style: "bodySmall", color: "muted" }),
            ui.text("Финский программист, создатель ядра Linux", { style: "bodySmall", color: "muted" }),

            ui.button({
                text: "🔄 Обновить фото",
                style: "outlined",
                fillMaxWidth: true,
                onClick: function() {
                    api.toast("🔄 Обновлено!");
                }
            })

        ])
    });
}

function onUnload(api) {
    try {
        api.toast("🐧 Пока, Линус!");
    } catch(e) {}
}