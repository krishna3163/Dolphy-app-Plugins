// @plugin id=ir_reader name="IR Signal Reader" version=1.0
// @description Считывание ИК сигналов author=DCA

var isLearning = false;

function onLoad(api) {
    api.other.add({
        section: "plugins",
        title: "📡 IR Reader",
        description: "Считывание ИК сигналов",
        icon: "remote",
        screen: "main",
        color: 0xFF9C27B0
    });
}

function screen_main(ui, api, state) {
    if (!state._init) {
        api.setState({
            _init: true,
            isLearning: false,
            signals: [],
            selectedIndex: -1,
            savedFiles: []
        });
    }

    var isLearning = state.isLearning || false;
    var signals = state.signals || [];
    var selectedIndex = state.selectedIndex || -1;
    var savedFiles = state.savedFiles || [];

    var hasIr = api.ir && api.ir.hasIrEmitter ? api.ir.hasIrEmitter() : false;

    function learnSignal() {
        if (isLearning) return;
        if (!hasIr) {
            api.toast("❌ Нет ИК-порта");
            return;
        }
        
        api.setState({ isLearning: true });
        api.toast("📡 Наведите пульт и нажмите кнопку");

        try {
            api.ir.learn(function(result) {
                if (!result) {
                    api.setState({ isLearning: false });
                    api.toast("❌ Сигнал не распознан");
                    return;
                }

                var decoded = decodeIRSignal(result);
                var newSignal = {
                    name: "Signal_" + (signals.length + 1),
                    protocol: decoded.protocol || "raw",
                    address: decoded.address || "00000000",
                    command: decoded.command || "00000000",
                    data: result
                };

                var s = api.getState();
                var updated = s.signals || [];
                updated.push(newSignal);
                s.signals = updated;
                s.isLearning = false;
                s.selectedIndex = updated.length - 1;
                api.setState(s);
                
                api.toast("✅ Сигнал сохранён: " + newSignal.protocol);
            });
        } catch(e) {
            api.setState({ isLearning: false });
            api.toast("❌ Ошибка: " + e.message);
        }
    }

    function decodeIRSignal(data) {
        var result = { protocol: "raw", address: "00000000", command: "00000000" };
        try {
            if (data && data.length >= 32) {
                var nec = parseNEC(data);
                if (nec) return { protocol: "NEC", address: nec.address, command: nec.command };
            }
            if (data && data.length >= 12) {
                var sirc = parseSIRC(data);
                if (sirc) return { protocol: "Sony SIRC", address: sirc.address, command: sirc.command };
            }
            if (data && data.length >= 14) {
                var rc5 = parseRC5(data);
                if (rc5) return { protocol: "RC5", address: rc5.address, command: rc5.command };
            }
        } catch(e) {}
        return result;
    }

    function parseNEC(data) {
        try {
            var addr = "", cmd = "";
            for (var i = 0; i < 8; i++) addr += data[i] > 0 ? "1" : "0";
            for (var i = 8; i < 16; i++) cmd += data[i] > 0 ? "1" : "0";
            return { address: hexPad(parseInt(addr, 2)), command: hexPad(parseInt(cmd, 2)) };
        } catch(e) { return null; }
    }

    function parseSIRC(data) {
        try {
            var cmd = "", addr = "";
            var len = Math.min(data.length, 12);
            for (var i = 0; i < len && i < 7; i++) cmd += data[i] > 0 ? "1" : "0";
            for (var i = 7; i < len; i++) addr += data[i] > 0 ? "1" : "0";
            return { address: hexPad(parseInt(addr || "0", 2)), command: hexPad(parseInt(cmd || "0", 2)) };
        } catch(e) { return null; }
    }

    function parseRC5(data) {
        try {
            var bits = data.slice(2);
            var addr = "", cmd = "";
            for (var i = 0; i < 5 && i < bits.length; i++) addr += bits[i] > 0 ? "1" : "0";
            for (var i = 5; i < 11 && i < bits.length; i++) cmd += bits[i] > 0 ? "1" : "0";
            return { address: hexPad(parseInt(addr || "0", 2)), command: hexPad(parseInt(cmd || "0", 2)) };
        } catch(e) { return null; }
    }

    function hexPad(num) {
        var hex = num.toString(16).toUpperCase();
        while (hex.length < 8) hex = "0" + hex;
        return hex;
    }

    function saveSignal(index) {
        if (index < 0 || index >= signals.length) {
            api.toast("❌ Выберите сигнал");
            return;
        }
        var signal = signals[index];
        try {
            var fileName = signal.name + ".ir";
            var content = "Filetype: IR signals file\nVersion: 1\n";
            content += "name: " + signal.name + "\n";
            content += "protocol: " + signal.protocol + "\n";
            content += "address: " + signal.address + "\n";
            content += "command: " + signal.command + "\n";
            api.files.write(fileName, content);
            api.toast("✅ Сохранён: " + fileName);
            var s = api.getState();
            var files = s.savedFiles || [];
            if (files.indexOf(fileName) === -1) {
                files.push(fileName);
                s.savedFiles = files;
                api.setState(s);
            }
        } catch(e) {
            api.toast("❌ Ошибка: " + e.message);
        }
    }

    function deleteSignal(index) {
        if (index < 0 || index >= signals.length) return;
        var s = api.getState();
        var updated = s.signals || [];
        updated.splice(index, 1);
        s.signals = updated;
        if (s.selectedIndex >= updated.length) s.selectedIndex = updated.length - 1;
        if (s.selectedIndex < 0 && updated.length > 0) s.selectedIndex = 0;
        api.setState(s);
        api.toast("🗑️ Удалён");
    }

    function selectSignal(index) {
        if (index >= 0 && index < signals.length) {
            api.setState({ selectedIndex: index });
        }
    }

    var selectedSignal = selectedIndex >= 0 && selectedIndex < signals.length ? signals[selectedIndex] : null;

    if (!hasIr) {
        return ui.scaffold({
            topBar: { title: "IR Reader", showBack: true },
            content: ui.column({ padding: 32, alignment: "center", spacing: 16 }, [
                ui.icon("error", { size: 64 }),
                ui.text("ИК-порт не обнаружен", { style: "headlineSmall" }),
                ui.text("Это устройство не поддерживает ИК", { style: "bodyMedium", color: "muted" })
            ])
        });
    }

    var contentItems = [];

    // Статус
    contentItems.push(ui.materialCard({ padding: 16, spacing: 4 }, [
        ui.text("Статус", { style: "titleMedium" }),
        ui.text(isLearning ? "🔴 Обучение активно..." : "⚪ Ожидание", { style: "bodyMedium" }),
        ui.text("Сигналов: " + signals.length, { style: "bodySmall" }),
        ui.text("Выбран: " + (selectedSignal ? selectedSignal.name : "—"), { style: "bodySmall" })
    ]));

    // Кнопки
    contentItems.push(ui.row({ spacing: 8 }, [
        ui.button({
            text: isLearning ? "⏹ Стоп" : "📡 Учить",
            style: "filled",
            color: isLearning ? 0xFFF44336 : 0xFF4CAF50,
            flex: 1,
            onClick: function() {
                if (isLearning) {
                    api.setState({ isLearning: false });
                    api.toast("⏹ Остановлено");
                } else {
                    learnSignal();
                }
            }
        }),
        ui.button({
            text: "💾 Сохранить",
            style: "outlined",
            flex: 1,
            onClick: function() {
                if (selectedSignal) {
                    saveSignal(selectedIndex);
                } else {
                    api.toast("❌ Выберите сигнал");
                }
            }
        })
    ]));

    contentItems.push(ui.divider());

    // Список сигналов
    contentItems.push(ui.row({ spacing: 8 }, [
        ui.text("Сигналы (" + signals.length + ")", { style: "titleMedium" }),
        ui.button({
            text: "Очистить",
            style: "text",
            color: 0xFFF44336,
            onClick: function() {
                if (signals.length > 0) {
                    api.setState({ signals: [], selectedIndex: -1 });
                    api.toast("🗑 Очищено");
                }
            }
        })
    ]));

    if (signals.length === 0) {
        contentItems.push(ui.text("Нет сигналов. Нажмите 'Учить'", { style: "bodySmall", color: "muted" }));
    } else {
        for (var i = 0; i < signals.length; i++) {
            var sig = signals[i];
            var isSelected = (i === selectedIndex);
            var cardItems = [];
            cardItems.push(ui.row({ spacing: 8 }, [
                ui.text(sig.name + (isSelected ? " ✅" : ""), { 
                    style: "bodyMedium",
                    color: isSelected ? "#1976D2" : "#000000"
                }),
                ui.text(sig.protocol, { style: "bodySmall", color: "muted" })
            ]));
            cardItems.push(ui.row({ spacing: 8 }, [
                ui.text("Addr: " + sig.address, { style: "bodySmall", color: "muted" }),
                ui.text("Cmd: " + sig.command, { style: "bodySmall", color: "muted" })
            ]));
            
            contentItems.push(ui.materialCard({ 
                padding: 12, 
                spacing: 2,
                backgroundColor: isSelected ? 0xFFE3F2FD : 0x00000000,
                onClick: function(idx) {
                    return function() { selectSignal(idx); };
                }(i)
            }, cardItems));
        }
    }

    contentItems.push(ui.divider());

    // Сохранённые файлы
    contentItems.push(ui.text("Файлы (" + savedFiles.length + ")", { style: "titleMedium" }));
    if (savedFiles.length === 0) {
        contentItems.push(ui.text("Нет сохранённых .ir файлов", { style: "bodySmall", color: "muted" }));
    } else {
        for (var j = 0; j < savedFiles.length; j++) {
            var file = savedFiles[j];
            contentItems.push(ui.row({ spacing: 8 }, [
                ui.text("📄 " + file, { style: "bodySmall", flex: 1 }),
                ui.button({
                    text: "📖",
                    style: "text",
                    onClick: function(fname) {
                        return function() {
                            try {
                                var content = api.files.read(fname);
                                api.toast("✅ Прочитан: " + fname);
                            } catch(e) {
                                api.toast("❌ Ошибка чтения");
                            }
                        };
                    }(file)
                })
            ]));
        }
    }

    return ui.scaffold({
        topBar: { title: "📡 IR Reader", showBack: true },
        content: ui.lazyColumn({ padding: 16, spacing: 12 }, contentItems)
    });
}

function onUnload(api) {
    if (isLearning) {
        isLearning = false;
        try { api.ir.stopLearn(); } catch(e) {}
    }
}