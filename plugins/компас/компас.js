//@plugin id=compass_pro name="Цифровой Компас" version=14.88
//@description «Надежный компас на датчике 2 с плавной ASCII-шкалой и быстрым запуском без зависаний.» author=urnq

var activeSensorId = null;
var isFirstRun = true;
var lastVibeDegrees = -1;

function onLoad(api) {
    try {
        api.other.add({
            section: "plugins",
            title: "🧭🗺️Компас",
            description: "«Надежный компас на датчике 2 с плавной ASCII-шкалой и быстрым запуском без зависаний.»",
            icon: "explore",
            screen: "main",
            color: 0xFF9C27B0
        });
    } catch(e) {}
}

function onUnload(api) {
    try {
        if (activeSensorId && api.sensors) {
            try { api.sensors.stop(activeSensorId); } catch(e) {}
            activeSensorId = null;
        }
    } catch(e) {}
}

function parseSensorData(data) {
    var result = { x: 0, y: 0, z: 0 };
    if (Array.isArray(data) && data.length >= 3) {
        result.x = data[0]; result.y = data[1]; result.z = data[2];
    } else if (data && data.values && data.values.length >= 3) {
        result.x = data.values[0]; result.y = data.values[1]; result.z = data.values[2];
    } else if (data && data.x !== undefined) {
        result.x = data.x || 0; result.y = data.y || 0; result.z = data.z || 0;
    }
    return result;
}

function safeSetState(api, changes) {
    try {
        var s = api.getState();
        if (!s) return;
        for (var key in changes) { s[key] = changes[key]; }
        api.setState(s);
    } catch(e) {}
}

function screen_main(ui, api, state) {
    try {
        if (!state._init) {
            safeSetState(api, { _init: true, isScanning: false, degrees: 0, direction: "СЕВЕР ⬆️", totalField: 0, rawZ: 0, rawX: 0, rawY: 0 });
        }

        var s = api.getState() || {};

        var startCompass = function() {
            if (activeSensorId) { try { api.sensors.stop(activeSensorId); } catch(e){} }
            
            activeSensorId = api.sensors.start(2, function(data) {
                var p = parseSensorData(data);
                var bField = Math.sqrt(p.x*p.x + p.y*p.y + p.z*p.z);
                var heading = Math.atan2(-p.x, p.y) * 180 / Math.PI;
                var degrees = (heading + 360) % 360;
                
                var cardinalPoints = [0, 90, 180, 270];
                var inVibeZone = false;
                for (var cp = 0; cp < cardinalPoints.length; cp++) {
                    var diff = Math.abs(degrees - cardinalPoints[cp]);
                    if (diff > 180) diff = 360 - diff;
                    if (diff <= 3) { inVibeZone = true; break; }
                }
                if (inVibeZone && lastVibeDegrees !== 1) {
                    if (api.vibrator) api.vibrator.vibrate(50);
                    lastVibeDegrees = 1;
                } else if (!inVibeZone) {
                    lastVibeDegrees = -1;
                }
                
                var dir = "СЕВЕР ⬆️";
                if (degrees >= 22.5 && degrees < 67.5) dir = "СЕВЕРО-ВОСТОК ↗️";
                else if (degrees >= 67.5 && degrees < 112.5) dir = "ВОСТОК ➡️";
                else if (degrees >= 112.5 && degrees < 157.5) dir = "ЮГО-ВОСТОК ↘️";
                else if (degrees >= 157.5 && degrees < 202.5) dir = "ЮГ ⬇️";
                else if (degrees >= 202.5 && degrees < 247.5) dir = "ЮГО-ЗАПАД ↙️";
                else if (degrees >= 247.5 && degrees < 292.5) dir = "ЗАПАД ⬅️";
                else if (degrees >= 292.5 && degrees < 337.5) dir = "СЕВЕРО-ЗАПАД ↖️";

                safeSetState(api, { degrees: degrees, direction: dir, totalField: bField, rawX: p.x, rawY: p.y, rawZ: p.z });
            });
            safeSetState(api, { isScanning: true });
        };

        var stopCompass = function() {
            if (activeSensorId) { try { api.sensors.stop(activeSensorId); } catch(e){} }
            activeSensorId = null;
            safeSetState(api, { isScanning: false });
        };

        var deg = Math.round(s.degrees || 0);
        var hasInterference = (s.totalField || 0) > 75;
        
        var tilt = Math.sqrt(s.rawX*s.rawX + s.rawY*s.rawY);
        var vertRatio = (s.totalField || 0) > 0 ? Math.abs(s.rawZ) / s.totalField : 0;
        var isFlat = vertRatio > 0.7;

        var asciiTape = " [  З  •  •  С  •  •  В  ] ";
        if (s.isScanning) {
            var fullTape = " С • • СВ • • В • • ЮВ • • Ю • • ЮЗ • • З • • СЗ • • С • • СВ • • В • • ЮВ • • Ю ";
            var index = Math.round((s.degrees / 360) * 48);
            asciiTape = "◄  " + fullTape.substring(index, index + 16) + "  ►";
        }

        return ui.scaffold({
            topBar: { title: "🧭 Компас PRO v14.88", showBack: true },
            content: ui.column({ padding: 16, spacing: 16 }, [
                ui.materialCard({ padding: 12 }, [
                    ui.column({ spacing: 6 }, [
                        ui.text("Совет:", { style: "titleSmall" }),
                        ui.text(isFlat ? "✅ Горизонт в норме" : "⚠️ Положи телефон горизонтально!", { 
                            style: "bodySmall", color: isFlat ? "primary" : "error" 
                        }),
                        ui.text(hasInterference ? "⚠️ ОБНАРУЖЕН МЕТАЛЛ! Отойди от помех." : "• Держи устройство горизонтально экраном вверх.\n• Убери магнит: Сними магнитный чехол и отойди от любого металла (машины, заборы, компы, розетки) — они сильно сбивают датчик.", 
                                { style: "bodySmall", color: hasInterference ? "error" : "muted" })
                    ])
                ]),
                ui.materialCard({ padding: 24 }, [
                    ui.column({ spacing: 16, alignItems: "center" }, [
                        ui.text(s.direction || "Неизвестно", { style: "headlineMedium", color: hasInterference ? "error" : 0xFF00BCD4 }),
                        ui.text(deg + "°", { style: "displayLarge" }),
                        ui.text(asciiTape, { style: "titleMedium", color: "muted" }),
                        ui.linearProgress({ value: (s.degrees || 0) / 360, color: hasInterference ? "error" : 0xFF00BCD4 })
                    ])
                ]),
                ui.row({ spacing: 8 }, [
                    !s.isScanning ? 
                    ui.button({ text: "▶️ ВКЛЮЧИТЬ КОМПАС", style: "filled", color: 0xFF00BCD4, flex: 1, onClick: startCompass }) :
                    ui.button({ text: "⏹ ОСТАНОВИТЬ", style: "outlined", color: 0xFFF44336, flex: 1, onClick: stopCompass })
                ])
            ])
        });
    } catch(e) { return ui.text("Ошибка: " + e); }
}