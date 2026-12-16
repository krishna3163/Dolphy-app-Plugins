// @plugin id=dolphy_blogger_tycoon name="Blogger Tycoon" version=3.0

function onLoad(api) {
    api.other.add({
        section: "other",
        title: "Блогер Tycoon",
        description: "Прокачайся до x1000! 50+ улучшений, множители, бустеры!",
        icon: "movie",
        color: 0xFF667EEA,
        screen: "main"
    });
}

function screen_main(ui, api, state) {
    // Базовые данные
    var subscribers = state.subscribers || 0;
    var money = state.money || 100;
    var energy = state.energy || 100;
    var maxEnergy = state.maxEnergy || 100;
    var level = state.level || 1;
    var exp = state.exp || 0;
    var expToNext = state.expToNext || 100;
    var videos = state.videos || 0;
    var totalViews = state.totalViews || 0;
    var fame = state.fame || 0;
    var message = state.message || "🎬 Добро пожаловать! Начни снимать видео!";
    
    // Множители (уровень = множитель)
    var multiSubs = state.multiSubs || 1;
    var multiMoney = state.multiMoney || 1;
    var multiExp = state.multiExp || 1;
    var multiViews = state.multiViews || 1;
    var multiEnergy = state.multiEnergy || 1;
    var multiFame = state.multiFame || 1;
    var multiLuck = state.multiLuck || 1;
    var multiViral = state.multiViral || 1;
    
    // Улучшения студии (50 уровней каждое)
    var camera = state.camera || 1;
    var mic = state.mic || 1;
    var light = state.light || 1;
    var editing = state.editing || 1;
    var promo = state.promo || 1;
    var script = state.script || 1;
    var thumbnail = state.thumbnail || 1;
    var seo = state.seo || 1;
    var collab = state.collab || 1;
    var merch = state.merch || 1;
    var studio = state.studio || 1;
    var team = state.team || 1;
    var network = state.network || 1;
    var brand = state.brand || 1;
    var ai = state.ai || 1;
    var hologram = state.hologram || 1;
    var spaceship = state.spaceship || 1;
    var timeMachine = state.timeMachine || 1;
    var universe = state.universe || 1;
    var multiverse = state.multiverse || 1;
    
    // Бустеры
    var booster2x = state.booster2x || 0;
    var booster5x = state.booster5x || 0;
    var booster10x = state.booster10x || 0;
    var booster50x = state.booster50x || 0;
    var booster100x = state.booster100x || 0;
    var activeBooster = state.activeBooster || 0;
    var boosterTime = state.boosterTime || 0;
    
    // Спецпредметы
    var hasRingLight = state.hasRingLight || false;
    var hasGreenScreen = state.hasGreenScreen || false;
    var hasDrone = state.hasDrone || false;
    var hasManager = state.hasManager || false;
    var hasHelicopter = state.hasHelicopter || false;
    var hasYacht = state.hasYacht || false;
    var hasIsland = state.hasIsland || false;
    var hasRocket = state.hasRocket || false;
    var hasPlanet = state.hasPlanet || false;
    var hasGalaxy = state.hasGalaxy || false;
    
    // Достижения
    var achFirstVideo = state.achFirstVideo || false;
    var ach100Subs = state.ach100Subs || false;
    var ach1000Subs = state.ach1000Subs || false;
    var ach10000Subs = state.ach10000Subs || false;
    var ach100000Subs = state.ach100000Subs || false;
    var achMillion = state.achMillion || false;
    var achBillion = state.achBillion || false;
    
    // Расчет общего бонуса
    function getTotalBonus() {
        var bonus = 1.0;
        
        // Базовые улучшения (дают до x5 каждое на 50 уровне)
        bonus += (camera - 1) * 0.08;
        bonus += (mic - 1) * 0.06;
        bonus += (light - 1) * 0.06;
        bonus += (editing - 1) * 0.10;
        bonus += (promo - 1) * 0.12;
        bonus += (script - 1) * 0.05;
        bonus += (thumbnail - 1) * 0.08;
        bonus += (seo - 1) * 0.08;
        bonus += (collab - 1) * 0.15;
        bonus += (merch - 1) * 0.05;
        
        // Продвинутые улучшения
        bonus += (studio - 1) * 0.20;
        bonus += (team - 1) * 0.25;
        bonus += (network - 1) * 0.30;
        bonus += (brand - 1) * 0.35;
        bonus += (ai - 1) * 0.50;
        bonus += (hologram - 1) * 0.75;
        bonus += (spaceship - 1) * 1.0;
        bonus += (timeMachine - 1) * 1.5;
        bonus += (universe - 1) * 2.0;
        bonus += (multiverse - 1) * 5.0;
        
        // Спецпредметы
        if (hasRingLight) bonus += 0.3;
        if (hasGreenScreen) bonus += 0.5;
        if (hasDrone) bonus += 0.8;
        if (hasManager) bonus += 1.0;
        if (hasHelicopter) bonus += 2.0;
        if (hasYacht) bonus += 3.0;
        if (hasIsland) bonus += 5.0;
        if (hasRocket) bonus += 10.0;
        if (hasPlanet) bonus += 50.0;
        if (hasGalaxy) bonus += 100.0;
        
        bonus += level * 0.05;
        
        // Применяем множители
        bonus = bonus * (1 + (multiSubs - 1) * 0.5);
        
        // Применяем активный бустер
        if (activeBooster > 0) {
            bonus = bonus * activeBooster;
        }
        
        return bonus;
    }

    // Типы видео
    var videoTypes = {
        "vlog": { name: "Влог", icon: "📹", cost: 10, subs: 5, money: 15, energy: 15, exp: 10, views: 50, fame: 1 },
        "review": { name: "Обзор", icon: "🎮", cost: 15, subs: 10, money: 25, energy: 20, exp: 15, views: 100, fame: 2 },
        "tutorial": { name: "Туториал", icon: "📚", cost: 20, subs: 15, money: 35, energy: 25, exp: 20, views: 150, fame: 2 },
        "challenge": { name: "Челлендж", icon: "🎯", cost: 25, subs: 20, money: 45, energy: 30, exp: 25, views: 200, fame: 3 },
        "stream": { name: "Стрим", icon: "🔴", cost: 30, subs: 25, money: 55, energy: 35, exp: 30, views: 250, fame: 3 },
        "interview": { name: "Интервью", icon: "🎤", cost: 40, subs: 35, money: 70, energy: 40, exp: 35, views: 350, fame: 5 },
        "prank": { name: "Пранк", icon: "😂", cost: 35, subs: 30, money: 60, energy: 35, exp: 30, views: 300, fame: 4 },
        "unboxing": { name: "Распаковка", icon: "📦", cost: 30, subs: 25, money: 50, energy: 30, exp: 28, views: 280, fame: 3 },
        "podcast": { name: "Подкаст", icon: "🎧", cost: 45, subs: 40, money: 80, energy: 45, exp: 40, views: 400, fame: 6 },
        "music": { name: "Клип", icon: "🎵", cost: 50, subs: 50, money: 100, energy: 50, exp: 50, views: 500, fame: 8 },
        "movie": { name: "Фильм", icon: "🎬", cost: 100, subs: 100, money: 200, energy: 60, exp: 70, views: 1000, fame: 15 },
        "series": { name: "Сериал", icon: "📺", cost: 200, subs: 200, money: 400, energy: 70, exp: 100, views: 2000, fame: 25 }
    };

    // Съемка видео
    function makeVideo(type) {
        var v = videoTypes[type];
        
        if (money < v.cost) {
            api.setState({ message: "❌ Недостаточно денег! Нужно " + v.cost + "💰" });
            return;
        }
        
        if (energy < v.energy) {
            api.setState({ message: "❌ Недостаточно энергии! Нужно " + v.energy + "⚡" });
            return;
        }
        
        var bonus = getTotalBonus();
        var viralChance = 0.1 * (1 + (multiViral - 1) * 0.5);
        var viral = Math.random() < viralChance;
        var luck = (0.8 + Math.random() * 0.4) * (1 + (multiLuck - 1) * 0.3);
        if (viral) luck = luck * 3.0;
        
        var newSubs = Math.floor(v.subs * bonus * luck * multiSubs);
        var newMoney = Math.floor(v.money * bonus * luck * multiMoney);
        var newExp = Math.floor(v.exp * bonus * multiExp);
        var newViews = Math.floor(v.views * bonus * luck * multiViews);
        var newFame = Math.floor(v.fame * bonus * multiFame);
        
        money = money - v.cost + newMoney;
        energy = energy - v.energy;
        subscribers = subscribers + newSubs;
        exp = exp + newExp;
        videos = videos + 1;
        totalViews = totalViews + newViews;
        fame = fame + newFame;
        
        var msg = "✅ " + v.icon + " " + v.name + " готово!\n";
        msg = msg + "👥 +" + fmt(newSubs) + " подписчиков\n";
        msg = msg + "👁 +" + fmt(newViews) + " просмотров\n";
        msg = msg + "💰 +" + fmt(newMoney) + " монет\n";
        msg = msg + "⭐ +" + fmt(newExp) + " опыта\n";
        msg = msg + "🌟 +" + fmt(newFame) + " славы";
        
        if (viral) {
            msg = "🔥🔥🔥 ВИРУСНЫЙ ХИТ! 🔥🔥🔥\n" + msg;
        }
        
        if (activeBooster > 0) {
            msg = msg + "\n⚡ БУСТЕР x" + activeBooster + " активен!";
        }
        
        // Проверка достижений
        if (!achFirstVideo && videos >= 1) { achFirstVideo = true; msg = msg + "\n🏆 Достижение: Первое видео!"; }
        if (!ach100Subs && subscribers >= 100) { ach100Subs = true; msg = msg + "\n🏆 Достижение: 100 подписчиков!"; }
        if (!ach1000Subs && subscribers >= 1000) { ach1000Subs = true; msg = msg + "\n🏆 Достижение: 1000 подписчиков!"; }
        if (!ach10000Subs && subscribers >= 10000) { ach10000Subs = true; msg = msg + "\n🏆 Достижение: 10K подписчиков!"; }
        if (!ach100000Subs && subscribers >= 100000) { ach100000Subs = true; msg = msg + "\n🏆 Достижение: 100K подписчиков!"; }
        if (!achMillion && subscribers >= 1000000) { achMillion = true; msg = msg + "\n👑 Достижение: МИЛЛИОН!"; }
        if (!achBillion && subscribers >= 1000000000) { achBillion = true; msg = msg + "\n🌟 Достижение: МИЛЛИАРД!"; }
        
        while (exp >= expToNext) {
            exp = exp - expToNext;
            level = level + 1;
            expToNext = Math.floor(expToNext * 1.3);
            maxEnergy = maxEnergy + 20;
            energy = maxEnergy;
            msg = msg + "\n🎉 УРОВЕНЬ " + level + "!";
        }
        
        // Уменьшаем время бустера
        if (boosterTime > 0) {
            boosterTime = boosterTime - 1;
            if (boosterTime <= 0) {
                activeBooster = 0;
                msg = msg + "\n⏰ Бустер закончился!";
            }
        }
        
        message = msg;
        
        api.setState({
            subscribers: subscribers,
            money: money,
            energy: energy,
            maxEnergy: maxEnergy,
            level: level,
            exp: exp,
            expToNext: expToNext,
            videos: videos,
            totalViews: totalViews,
            fame: fame,
            message: message,
            activeBooster: activeBooster,
            boosterTime: boosterTime,
            achFirstVideo: achFirstVideo,
            ach100Subs: ach100Subs,
            ach1000Subs: ach1000Subs,
            ach10000Subs: ach10000Subs,
            ach100000Subs: ach100000Subs,
            achMillion: achMillion,
            achBillion: achBillion
        });
    }

    // Покупка улучшений
    function buyUpgrade(type) {
        var upgrades = {
            "camera": { cost: 50, level: camera, name: "📷 Камера" },
            "mic": { cost: 40, level: mic, name: "🎙 Микрофон" },
            "light": { cost: 60, level: light, name: "💡 Свет" },
            "editing": { cost: 70, level: editing, name: "✂️ Монтаж" },
            "promo": { cost: 80, level: promo, name: "📢 Промо" },
            "script": { cost: 45, level: script, name: "📝 Сценарий" },
            "thumbnail": { cost: 55, level: thumbnail, name: "🖼 Превью" },
            "seo": { cost: 65, level: seo, name: "🔍 SEO" },
            "collab": { cost: 100, level: collab, name: "🤝 Коллаб" },
            "merch": { cost: 90, level: merch, name: "👕 Мерч" },
            "studio": { cost: 200, level: studio, name: "🏢 Студия" },
            "team": { cost: 500, level: team, name: "👥 Команда" },
            "network": { cost: 1000, level: network, name: "🌐 Сеть" },
            "brand": { cost: 2000, level: brand, name: "💎 Бренд" },
            "ai": { cost: 5000, level: ai, name: "🤖 ИИ" },
            "hologram": { cost: 10000, level: hologram, name: "🌠 Голограмма" },
            "spaceship": { cost: 50000, level: spaceship, name: "🚀 Космолет" },
            "timeMachine": { cost: 100000, level: timeMachine, name: "⏰ Машина времени" },
            "universe": { cost: 500000, level: universe, name: "🌌 Вселенная" },
            "multiverse": { cost: 1000000, level: multiverse, name: "🌠 Мультивселенная" }
        };
        
        var u = upgrades[type];
        var cost = Math.floor(u.cost * Math.pow(1.4, u.level - 1));
        
        if (money < cost) {
            api.setState({ message: "❌ Не хватает " + fmt(cost - money) + "💰" });
            return;
        }
        
        money = money - cost;
        
        var updateData = { money: money, message: "🔧 " + u.name + " → ур." + (u.level + 1) + "! (-" + fmt(cost) + "💰)" };
        updateData[type] = u.level + 1;
        
        api.setState(updateData);
    }

    // Покупка множителей
    function buyMultiplier(type) {
        var multipliers = {
            "multiSubs": { cost: 1000, level: multiSubs, name: "👥 Подписчики x" },
            "multiMoney": { cost: 1000, level: multiMoney, name: "💰 Деньги x" },
            "multiExp": { cost: 800, level: multiExp, name: "⭐ Опыт x" },
            "multiViews": { cost: 500, level: multiViews, name: "👁 Просмотры x" },
            "multiEnergy": { cost: 600, level: multiEnergy, name: "⚡ Энергия x" },
            "multiFame": { cost: 1200, level: multiFame, name: "🌟 Слава x" },
            "multiLuck": { cost: 2000, level: multiLuck, name: "🍀 Удача x" },
            "multiViral": { cost: 5000, level: multiViral, name: "🔥 Вирусность x" }
        };
        
        var m = multipliers[type];
        var cost = Math.floor(m.cost * Math.pow(2, m.level - 1));
        
        if (money < cost) {
            api.setState({ message: "❌ Нужно " + fmt(cost) + "💰" });
            return;
        }
        
        money = money - cost;
        
        var updateData = { money: money, message: "📈 " + m.name + (m.level + 1) + " куплен! (-" + fmt(cost) + "💰)" };
        updateData[type] = m.level + 1;
        
        api.setState(updateData);
    }

    // Покупка бустеров
    function buyBooster(type) {
        var boosters = {
            "booster2x": { cost: 500, time: 10, multi: 2, name: "⚡ Бустер x2" },
            "booster5x": { cost: 2000, time: 15, multi: 5, name: "⚡ Бустер x5" },
            "booster10x": { cost: 5000, time: 20, multi: 10, name: "💥 Бустер x10" },
            "booster50x": { cost: 20000, time: 25, multi: 50, name: "🚀 Бустер x50" },
            "booster100x": { cost: 50000, time: 30, multi: 100, name: "🌟 Бустер x100" }
        };
        
        var b = boosters[type];
        
        if (money < b.cost) {
            api.setState({ message: "❌ Нужно " + fmt(b.cost) + "💰" });
            return;
        }
        
        if (activeBooster > 0) {
            api.setState({ message: "❌ Бустер уже активен! (x" + activeBooster + ")" });
            return;
        }
        
        money = money - b.cost;
        activeBooster = b.multi;
        boosterTime = b.time;
        
        api.setState({
            money: money,
            activeBooster: activeBooster,
            boosterTime: boosterTime,
            message: "⚡ " + b.name + " активирован на " + b.time + " видео!"
        });
    }

    // Покупка спецпредметов
    function buySpecial(item) {
        var items = {
            "ringlight": { cost: 500, name: "💡 Кольцевая лампа", desc: "+30% бонус", has: hasRingLight, state: "hasRingLight" },
            "greenscreen": { cost: 1000, name: "🟢 Хромакей", desc: "+50% бонус", has: hasGreenScreen, state: "hasGreenScreen" },
            "drone": { cost: 2000, name: "🚁 Дрон", desc: "+80% бонус", has: hasDrone, state: "hasDrone" },
            "manager": { cost: 5000, name: "👔 Менеджер", desc: "+100% бонус", has: hasManager, state: "hasManager" },
            "helicopter": { cost: 10000, name: "🚁 Вертолет", desc: "+200% бонус", has: hasHelicopter, state: "hasHelicopter" },
            "yacht": { cost: 50000, name: "🛥 Яхта", desc: "+300% бонус", has: hasYacht, state: "hasYacht" },
            "island": { cost: 100000, name: "🏝 Остров", desc: "+500% бонус", has: hasIsland, state: "hasIsland" },
            "rocket": { cost: 500000, name: "🚀 Ракета", desc: "+1000% бонус", has: hasRocket, state: "hasRocket" },
            "planet": { cost: 1000000, name: "🪐 Планета", desc: "+5000% бонус", has: hasPlanet, state: "hasPlanet" },
            "galaxy": { cost: 5000000, name: "🌌 Галактика", desc: "+10000% бонус", has: hasGalaxy, state: "hasGalaxy" }
        };
        
        var it = items[item];
        
        if (it.has) {
            api.setState({ message: "✅ " + it.name + " уже куплен!" });
            return;
        }
        
        if (money < it.cost) {
            api.setState({ message: "❌ Нужно " + fmt(it.cost) + "💰" });
            return;
        }
        
        money = money - it.cost;
        
        var update = { money: money, message: "🎉 " + it.name + " куплен! " + it.desc };
        update[it.state] = true;
        
        api.setState(update);
    }

    // Восстановление энергии
    if (energy < maxEnergy) {
        energy = energy + Math.floor(3 * multiEnergy);
        if (energy > maxEnergy) energy = maxEnergy;
        api.setState({ energy: energy });
    }

    // Форматирование
    function fmt(n) {
        if (n >= 1e15) return (n/1e15).toFixed(2) + "Q";
        if (n >= 1e12) return (n/1e12).toFixed(2) + "T";
        if (n >= 1e9) return (n/1e9).toFixed(2) + "B";
        if (n >= 1e6) return (n/1e6).toFixed(2) + "M";
        if (n >= 1e3) return (n/1e3).toFixed(2) + "K";
        return Math.floor(n);
    }

    // Интерфейс
    var content = [];
    
    content.push(ui.text("🎬 Блогер Tycoon ULTRA", { style: "titleLarge", color: 0xFF667EEA }));
    content.push(ui.text("Бонус: x" + getTotalBonus().toFixed(2), { style: "labelSmall", color: 0xFF4CAF50 }));
    if (activeBooster > 0) {
        content.push(ui.text("⚡ БУСТЕР x" + activeBooster + " (" + boosterTime + " видео)", { style: "labelMedium", color: 0xFFFFD54F }));
    }
    content.push(ui.spacer({ height: 6 }));
    
    // Статистика
    content.push(ui.materialCard({ contentPadding: 14, color: 0xFF1A237E }, [
        ui.text("📊 КАНАЛ", { style: "labelLarge", color: 0xFF90CAF9 }),
        ui.spacer({ height: 8 }),
        ui.text("👥 Подписчики: " + fmt(subscribers), { style: "bodyLarge", color: 0xFFFFFFFF }),
        ui.text("👁 Просмотры: " + fmt(totalViews), { style: "bodyMedium", color: 0xFFB0BEC5 }),
        ui.text("💰 Баланс: " + fmt(money) + " ₽", { style: "bodyLarge", color: 0xFFFFF176 }),
        ui.text("⭐ Уровень: " + level + " | Опыт: " + fmt(exp) + "/" + fmt(expToNext), { style: "bodyMedium", color: 0xFFB9F6CA }),
        ui.text("🎥 Видео: " + fmt(videos) + " | 🌟 Слава: " + fmt(fame), { style: "bodyMedium", color: 0xFFCE93D8 }),
        ui.text("⚡ Энергия: " + fmt(energy) + "/" + fmt(maxEnergy), { style: "bodyMedium", color: 0xFFFF8A80 })
    ]));
    
    content.push(ui.spacer({ height: 10 }));
    
    // Видео
    content.push(ui.text("🎥 СНЯТЬ ВИДЕО:", { style: "titleSmall", color: 0xFFFFB74D }));
    content.push(ui.divider());
    
    var videoKeys = Object.keys(videoTypes);
    for (var i = 0; i < videoKeys.length; i++) {
        var key = videoKeys[i];
        var v = videoTypes[key];
        
        content.push(ui.button({
            text: v.icon + " " + v.name + " | 💰" + v.cost + " ⚡" + v.energy,
            enabled: money >= v.cost && energy >= v.energy,
            onClick: (function(k) { return function() { makeVideo(k); }; })(key)
        }));
    }
    
    content.push(ui.spacer({ height: 10 }));
    
    // Бустеры
    content.push(ui.text("⚡ БУСТЕРЫ:", { style: "titleSmall", color: 0xFFFFD54F }));
    content.push(ui.divider());
    
    content.push(ui.button({
        text: "x2 (10 видео) - 500💰",
        enabled: money >= 500 && activeBooster === 0,
        onClick: function() { buyBooster("booster2x"); }
    }));
    
    content.push(ui.button({
        text: "x5 (15 видео) - 2000💰",
        enabled: money >= 2000 && activeBooster === 0,
        onClick: function() { buyBooster("booster5x"); }
    }));
    
    content.push(ui.button({
        text: "x10 (20 видео) - 5000💰",
        enabled: money >= 5000 && activeBooster === 0,
        onClick: function() { buyBooster("booster10x"); }
    }));
    
    content.push(ui.button({
        text: "x50 (25 видео) - 20K💰",
        enabled: money >= 20000 && activeBooster === 0,
        onClick: function() { buyBooster("booster50x"); }
    }));
    
    content.push(ui.button({
        text: "x100 (30 видео) - 50K💰",
        enabled: money >= 50000 && activeBooster === 0,
        onClick: function() { buyBooster("booster100x"); }
    }));
    
    content.push(ui.spacer({ height: 10 }));
    
    // Множители
    content.push(ui.text("📈 МНОЖИТЕЛИ:", { style: "titleSmall", color: 0xFFE1BEE7 }));
    content.push(ui.divider());
    
    var multis = [
        { key: "multiSubs", name: "👥 Подписчики", level: multiSubs },
        { key: "multiMoney", name: "💰 Деньги", level: multiMoney },
        { key: "multiExp", name: "⭐ Опыт", level: multiExp },
        { key: "multiViews", name: "👁 Просмотры", level: multiViews },
        { key: "multiEnergy", name: "⚡ Энергия", level: multiEnergy },
        { key: "multiFame", name: "🌟 Слава", level: multiFame },
        { key: "multiLuck", name: "🍀 Удача", level: multiLuck },
        { key: "multiViral", name: "🔥 Вирусность", level: multiViral }
    ];
    
    for (var m = 0; m < multis.length; m++) {
        var mu = multis[m];
        var muCost = Math.floor(1000 * Math.pow(2, mu.level - 1));
        
        content.push(ui.button({
            text: mu.name + " x" + mu.level + " → x" + (mu.level + 1) + " (" + fmt(muCost) + "💰)",
            enabled: money >= muCost,
            onClick: (function(k) { return function() { buyMultiplier(k); }; })(mu.key)
        }));
    }
    
    content.push(ui.spacer({ height: 10 }));
    
    // Улучшения
    content.push(ui.text("🔧 УЛУЧШЕНИЯ:", { style: "titleSmall", color: 0xFFA5D6A7 }));
    content.push(ui.divider());
    
    var upgradesList = [
        { key: "camera", level: camera, cost: 50, name: "📷 Камера" },
        { key: "mic", level: mic, cost: 40, name: "🎙 Микрофон" },
        { key: "light", level: light, cost: 60, name: "💡 Свет" },
        { key: "editing", level: editing, cost: 70, name: "✂️ Монтаж" },
        { key: "script", level: script, cost: 45, name: "📝 Сценарий" },
        { key: "thumbnail", level: thumbnail, cost: 55, name: "🖼 Превью" },
        { key: "seo", level: seo, cost: 65, name: "🔍 SEO" },
        { key: "promo", level: promo, cost: 80, name: "📢 Промо" },
        { key: "merch", level: merch, cost: 90, name: "👕 Мерч" },
        { key: "collab", level: collab, cost: 100, name: "🤝 Коллаб" },
        { key: "studio", level: studio, cost: 200, name: "🏢 Студия" },
        { key: "team", level: team, cost: 500, name: "👥 Команда" },
        { key: "network", level: network, cost: 1000, name: "🌐 Сеть" },
        { key: "brand", level: brand, cost: 2000, name: "💎 Бренд" },
        { key: "ai", level: ai, cost: 5000, name: "🤖 ИИ" },
        { key: "hologram", level: hologram, cost: 10000, name: "🌠 Голограмма" },
        { key: "spaceship", level: spaceship, cost: 50000, name: "🚀 Космолет" },
        { key: "timeMachine", level: timeMachine, cost: 100000, name: "⏰ Машина времени" },
        { key: "universe", level: universe, cost: 500000, name: "🌌 Вселенная" },
        { key: "multiverse", level: multiverse, cost: 1000000, name: "🌠 Мультивселенная" }
    ];
    
    for (var u = 0; u < upgradesList.length; u++) {
        var up = upgradesList[u];
        var upCost = Math.floor(up.cost * Math.pow(1.4, up.level - 1));
        
        content.push(ui.button({
            text: up.name + " ур." + up.level + " - " + fmt(upCost) + "💰",
            enabled: money >= upCost,
            onClick: (function(k) { return function() { buyUpgrade(k); }; })(up.key)
        }));
    }
    
    content.push(ui.spacer({ height: 10 }));
    
    // Спецпредметы
    content.push(ui.text("🎁 СПЕЦПРЕДМЕТЫ:", { style: "titleSmall", color: 0xFFFFD54F }));
    content.push(ui.divider());
    
    var specials = [
        { key: "ringlight", cost: 500, name: "💡 Кольцевая лампа", has: hasRingLight },
        { key: "greenscreen", cost: 1000, name: "🟢 Хромакей", has: hasGreenScreen },
        { key: "drone", cost: 2000, name: "🚁 Дрон", has: hasDrone },
        { key: "manager", cost: 5000, name: "👔 Менеджер", has: hasManager },
        { key: "helicopter", cost: 10000, name: "🚁 Вертолет", has: hasHelicopter },
        { key: "yacht", cost: 50000, name: "🛥 Яхта", has: hasYacht },
        { key: "island", cost: 100000, name: "🏝 Остров", has: hasIsland },
        { key: "rocket", cost: 500000, name: "🚀 Ракета", has: hasRocket },
        { key: "planet", cost: 1000000, name: "🪐 Планета", has: hasPlanet },
        { key: "galaxy", cost: 5000000, name: "🌌 Галактика", has: hasGalaxy }
    ];
    
    for (var s = 0; s < specials.length; s++) {
        var sp = specials[s];
        
        content.push(ui.button({
            text: (sp.has ? "✅ " : "") + sp.name + " - " + fmt(sp.cost) + "💰",
            enabled: money >= sp.cost && !sp.has,
            onClick: (function(k) { return function() { buySpecial(k); }; })(sp.key)
        }));
    }
    
    content.push(ui.spacer({ height: 10 }));
    
    // Достижения
    content.push(ui.text("🏆 ДОСТИЖЕНИЯ:", { style: "titleSmall", color: 0xFFFFD54F }));
    content.push(ui.divider());
    
    content.push(ui.text((achFirstVideo ? "✅" : "🔒") + " Первое видео", { style: "bodySmall", color: achFirstVideo ? 0xFF4CAF50 : 0xFF666666 }));
    content.push(ui.text((ach100Subs ? "✅" : "🔒") + " 100 подписчиков", { style: "bodySmall", color: ach100Subs ? 0xFF4CAF50 : 0xFF666666 }));
    content.push(ui.text((ach1000Subs ? "✅" : "🔒") + " 1000 подписчиков", { style: "bodySmall", color: ach1000Subs ? 0xFF4CAF50 : 0xFF666666 }));
    content.push(ui.text((ach10000Subs ? "✅" : "🔒") + " 10K подписчиков", { style: "bodySmall", color: ach10000Subs ? 0xFF4CAF50 : 0xFF666666 }));
    content.push(ui.text((ach100000Subs ? "✅" : "🔒") + " 100K подписчиков", { style: "bodySmall", color: ach100000Subs ? 0xFF4CAF50 : 0xFF666666 }));
    content.push(ui.text((achMillion ? "👑" : "🔒") + " МИЛЛИОН", { style: "bodySmall", color: achMillion ? 0xFFFFD700 : 0xFF666666 }));
    content.push(ui.text((achBillion ? "🌟" : "🔒") + " МИЛЛИАРД", { style: "bodySmall", color: achBillion ? 0xFFFFD700 : 0xFF666666 }));
    
    content.push(ui.spacer({ height: 10 }));
    
    // Лог
    content.push(ui.text("📋 ЛОГ:", { style: "titleSmall", color: 0xFFB0BEC5 }));
    content.push(ui.divider());
    content.push(ui.materialCard({ contentPadding: 12, color: 0xFF263238 }, [
        ui.text(message, { style: "bodyMedium", color: 0xFFECEFF1 })
    ]));

    return ui.scaffold({
        topBar: { title: "Blogger Tycoon ULTRA v3.0", showBack: true },
        content: ui.lazyColumn({ padding: 16, spacing: 6 }, content)
    });
}

function onUnload(api) {
    // Очистка
}