/* KPA（攻氪 Pocket Advance）手柄优先输入层，2026-12
 * 由 Android 原生层调用 window.KPA_ACTION(action, isRepeat, keyCode, keyName)。
 * 不依赖 navigator.getGamepads，避免 KPA 的幽灵轴 / 双重事件问题。
 */
'use strict';
(function () {
  var SAVE_KEY = 'kpa.goldminer.run.v1';
  var SETTINGS_KEY = 'kpa.goldminer.settings.v1';

  var S = {
    paused: false,
    pauseIndex: 0,
    helpOpen: false,
    diagOpen: false,
    muted: false,
    toastText: '',
    toastUntil: 0,
    newArmUntil: 0,
    playHintUntil: 0,
    lastRaw: null,
    rawLog: [],
    deviceLabel: '',
    lastMode: null,
    lastSysBackAt: 0
  };

  try {
    var savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    S.muted = !!savedSettings.muted;
  } catch (e) {}

  try {
    padsEnabled = false;
    isTouch = false;
    padsEl.classList.remove('on');
    layoutPads();
  } catch (e) {}

  function nowMs() { return Date.now(); }

  function toast(text) {
    S.toastText = String(text || '');
    S.toastUntil = nowMs() + 1400;
  }

  function readSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var v = JSON.parse(raw);
      if (!v || v.version !== 1) return null;
      if (!(v.level >= 1 && v.level <= MAX_LEVEL)) return null;
      if (typeof v.score !== 'number' || typeof v.goal !== 'number') return null;
      return v;
    } catch (e) { return null; }
  }

  function writeSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        version: 1,
        savedAt: nowMs(),
        level: level,
        levelDis: levelDis,
        score: score,
        goal: goal,
        goalAddOn: goalAddOn,
        stick: stick,
        strengthBoost: strengthBoost,
        cloverBonus: cloverBonus,
        rockBonus: rockBonus,
        diamondBonus: diamondBonus
      }));
    } catch (e) {}
  }

  function syncOnDraw() {
    if (S.lastMode === null) S.lastMode = mode;
    if (S.lastMode === mode) return;
    S.lastMode = mode;
    if (mode === 'goal') writeSave();
    if (mode === 'play') S.playHintUntil = nowMs() + 8000;
    if (mode === 'shop') ensureShopSel();
    if (mode === 'win') {
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    }
    if (mode === 'title') {
      S.paused = false;
      S.helpOpen = false;
      S.diagOpen = false;
      S.newArmUntil = 0;
    }
  }

  function ensureShopSel() {
    if (!shopItems || shopItems.length === 0) { shopSel = -1; return; }
    if (shopSel < 0 || shopSel >= shopItems.length) shopSel = 0;
  }

  function quickRetract() {
    if (claw.state !== 'drop') return;
    claw.state = 'pull';
    claw.caught = null;
    claw.price = 0;
    claw.weight = 0;
    claw.stickBonus = 1;
    minerPose = 'up';
  }

  function toTitle() {
    S.paused = false;
    S.helpOpen = false;
    S.diagOpen = false;
    mode = 'title';
    try { syncPadsVisibility(); } catch (e) {}
  }

  function openPause() {
    if (mode !== 'play') return;
    S.paused = true;
    S.pauseIndex = 0;
  }

  function continueSaved() {
    var v = readSave();
    if (!v) { toast('没有可用存档'); return; }
    level = v.level;
    levelDis = v.levelDis || v.level;
    score = v.score;
    goal = v.goal;
    goalAddOn = v.goalAddOn;
    stick = v.stick || 0;
    strengthBoost = v.strengthBoost || 0;
    cloverBonus = v.cloverBonus || 0;
    rockBonus = v.rockBonus || 0;
    diamondBonus = v.diamondBonus || 0;
    strengthFlag = 0;
    minerStrength = BASE_STRENGTH;
    timeLeft = 60;
    showGoal();
    toast('继续 · 第 ' + level + ' 关');
  }

  function startNewFromTitle() {
    var v = readSave();
    if (v) {
      if (nowMs() > S.newArmUntil) {
        S.newArmUntil = nowMs() + 2500;
        toast('再按一次 Y 确认新游戏（会覆盖存档）');
        return;
      }
    }
    S.newArmUntil = 0;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    resetRun();
  }

  function tryExit() {
    if (window.AndroidKPA && typeof window.AndroidKPA.exitApp === 'function') {
      window.AndroidKPA.exitApp();
    } else {
      toast('退出（仅在 KPA 壳中可用）');
    }
  }

  function sysBackFromTitle() {
    var t = nowMs();
    if (t - S.lastSysBackAt < 1500) {
      S.lastSysBackAt = 0;
      tryExit();
    } else {
      S.lastSysBackAt = t;
      toast('再按一次返回键退出游戏');
    }
  }

  function buySelected() {
    if (shopExitTimer > 0) return;
    ensureShopSel();
    var it = shopItems[shopSel];
    if (!it) return;
    if (score < it.price) {
      playSfx('tick', 0.35);
      toast('钱不够：$' + it.price);
      return;
    }
    score -= it.price;
    it.buy();
    shopBought = 1;
    shopFace = 'happy';
    shopItems.splice(shopSel, 1);
    playSfx('money');
    if (shopSel >= shopItems.length) shopSel = shopItems.length - 1;
    if (shopSel < 0) shopSel = 0;
  }

  function pauseOptionLabels() {
    return ['继续游戏', '操作说明', '输入诊断', '音效：' + (S.muted ? '关' : '开'), '返回标题'];
  }

  function handlePause(action, isRepeat) {
    if (action === 'up' || action === 'left') {
      S.pauseIndex = (S.pauseIndex + 5 - 1) % 5;
      return true;
    }
    if (action === 'down' || action === 'right') {
      S.pauseIndex = (S.pauseIndex + 1) % 5;
      return true;
    }
    if (isRepeat) return true;
    if (action === 'cancel' || action === 'sysback' || action === 'start') {
      S.paused = false;
      return true;
    }
    if (action === 'select') { S.helpOpen = true; return true; }
    if (action === 'confirm') {
      var i = S.pauseIndex;
      if (i === 0) S.paused = false;
      else if (i === 1) S.helpOpen = true;
      else if (i === 2) S.diagOpen = true;
      else if (i === 3) {
        S.muted = !S.muted;
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ muted: S.muted })); } catch (e) {}
        toast(S.muted ? '音效：关' : '音效：开');
      } else if (i === 4) {
        S.paused = false;
        toTitle();
      }
      return true;
    }
    return true;
  }

  function diagTextFor(entry) {
    if (!entry) return '（还没有收到按键）';
    return entry.name + '  ->  ' + entry.action + (entry.repeat ? '  (repeat)' : '');
  }

  function drawHelp() {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 6, 3, 0.96)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f5d76e';
    ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
    ctx.fillText('操作说明', 32, 42);
    ctx.fillStyle = '#ffe9a0';
    ctx.font = '14px "Microsoft YaHei", sans-serif';
    var lines = [
      '【手柄】A / ↓  放钩       X / ↑  炸药',
      'L1 / R1 / ← →  快速收钩（钩子伸出时）',
      'B / START  暂停       SELECT  操作说明',
      '【规则】每关 60 秒内达到目标金额才过关',
      '石头重、不值钱；钻石轻、值钱。',
      '抓到重物后按 X 用炸药，可以马上炸掉。',
      '钩子碰到 TNT 会立即爆炸，还能连锁。',
      '过关后到商店：← → 选择，A 购买，B 下一关。',
      '时间到、钩子回位才结算；没达标就重来。',
      '暂停菜单里可打开「输入诊断」核对键位。',
      '标题：A 继续/开始  ·  Y 新游戏  ·  SELECT 操作说明'
    ];
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 32, 82 + i * 24);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5d76e';
    ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
    ctx.fillText('按 B 返回', W / 2, 388);
    ctx.restore();
  }

  function drawDiag() {
    ctx.save();
    ctx.fillStyle = 'rgba(5, 8, 12, 0.97)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f5d76e';
    ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
    ctx.fillText('输入诊断', 28, 40);
    ctx.fillStyle = '#9fe28f';
    ctx.font = '13px "Microsoft YaHei", sans-serif';
    ctx.fillText('最近：' + diagTextFor(S.lastRaw), 28, 72);
    ctx.fillStyle = '#ccc';
    ctx.fillText('当前 mode=' + mode + '  已暂停=' + (S.paused ? '是' : '否'), 28, 96);
    ctx.fillText('设备：' + (S.deviceLabel || '（未收到设备信息）'), 28, 118);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillText('最近按键（最新在上，最多 8 条）：', 28, 146);
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    var list = S.rawLog.slice(0, 8);
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      ctx.fillText((i + 1) + '. ' + e.name + '  ->  ' + e.action + (e.repeat ? ' (repeat)' : ''), 36, 170 + i * 22);
    }
    if (list.length === 0) ctx.fillText('（还没有按键）', 36, 170);
    ctx.fillStyle = '#f5d76e';
    ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('按 B 返回 · 请把十字键 / ABXY / L1R1 / START / SELECT 都按一遍', W / 2, 388);
    ctx.restore();
  }

  function drawPause() {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1a1208';
    roundRect(120, 28, 310, 344, 12); ctx.fill();
    ctx.strokeStyle = '#f5d76e'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5d76e';
    ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
    ctx.fillText('暂停', W / 2, 72);

    var opts = pauseOptionLabels();
    for (var i = 0; i < opts.length; i++) {
      var y = 112 + i * 44;
      if (i === S.pauseIndex) {
        ctx.fillStyle = '#f5d76e';
        roundRect(150, y - 25, 250, 36, 7); ctx.fill();
        ctx.fillStyle = '#241700';
      } else {
        ctx.fillStyle = '#ffe9a0';
      }
      ctx.font = (i === S.pauseIndex ? 'bold ' : '') + '18px "Microsoft YaHei", sans-serif';
      ctx.fillText(opts[i], W / 2, y);
    }
    ctx.fillStyle = '#c9b78a';
    ctx.font = '13px "Microsoft YaHei", sans-serif';
    ctx.fillText('十字键选择 · A 确认 · B 继续', W / 2, 358);
    ctx.restore();
  }

  function drawBottomHint(text) {
    if (!text) return;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, H - 24, W, 24);
    ctx.fillStyle = '#ffe9a0';
    ctx.textAlign = 'center';
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    ctx.fillText(text, W / 2, H - 7);
    ctx.restore();
  }

  function drawPauseBadge() {
    ctx.save();
    ctx.fillStyle = 'rgba(90, 50, 10, 0.32)';
    roundRect(W - 200, 8, 56, 28, 6); ctx.fill();
    ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#5a3a10';
    ctx.textAlign = 'center';
    ctx.font = 'bold 9px "Microsoft YaHei", sans-serif';
    ctx.fillText('START', W - 172, 19);
    ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
    ctx.fillText('暂停', W - 172, 33);
    ctx.restore();
  }

  function drawShopControllerBox() {
    ctx.save();
    ctx.fillStyle = '#140c04';
    ctx.fillRect(18, 86, W - 36, 82);
    ctx.strokeStyle = '#e0b84a'; ctx.lineWidth = 1.5;
    roundRect(18, 86, W - 36, 82, 10); ctx.stroke();
    ctx.fillStyle = '#ffe9a0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
    ctx.fillText('十字键 ← → 选择物品', W / 2, 113);
    ctx.font = '13px "Microsoft YaHei", sans-serif';
    ctx.fillText('A 购买　·　B 下一关　·　SELECT 操作说明', W / 2, 139);
    ctx.fillStyle = '#c9b78a';
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    ctx.fillText('选中物品的说明显示在上方', W / 2, 158);
    ctx.restore();
  }

  function drawTitleHint() {
    var v = readSave();
    var text = v
      ? 'A 继续第 ' + v.level + ' 关　·　Y 新游戏　·　SELECT 操作说明'
      : 'A 开始游戏　·　SELECT 操作说明';
    drawBottomHint(text);
  }

  function drawToast() {
    if (!S.toastText || nowMs() > S.toastUntil) return;
    ctx.save();
    ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
    var wide = ctx.measureText(S.toastText).width + 30;
    if (wide > W - 20) wide = W - 20;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    roundRect((W - wide) / 2, H - 66, wide, 30, 7); ctx.fill();
    ctx.strokeStyle = '#f5d76e'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffe9a0';
    ctx.textAlign = 'center';
    ctx.fillText(S.toastText, W / 2, H - 44);
    ctx.restore();
  }

  function drawOverlay() {
    syncOnDraw();
    ctx.save();
    if (S.helpOpen) { drawHelp(); ctx.restore(); drawToast(); return; }
    if (S.diagOpen) { drawDiag(); ctx.restore(); drawToast(); return; }
    if (S.paused) { drawPause(); ctx.restore(); drawToast(); return; }

    if (mode === 'title') drawTitleHint();
    else if (mode === 'play') {
      drawPauseBadge();
      if (nowMs() < S.playHintUntil) {
        drawBottomHint('A 放钩　X 炸药　START 暂停　SELECT 帮助');
      }
    }
    else if (mode === 'shop') {
      drawShopControllerBox();
      drawBottomHint('← → 选择　A 购买　B 下一关　SELECT 操作说明');
    } else if (mode === 'result') {
      drawBottomHint(resultOk ? 'A 去商店　·　B 返回标题' : 'A 再试一次　·　B 返回标题');
    } else if (mode === 'win') {
      drawBottomHint('A 再来一局　·　B 返回标题');
    }
    ctx.restore();
    drawToast();
  }

  function handleTitle(action, isRepeat) {
    if (action === 'confirm' || action === 'start') {
      if (isRepeat) return true;
      var v = readSave();
      if (v) continueSaved(); else resetRun();
      return true;
    }
    if (action === 'y') {
      if (isRepeat) return true;
      startNewFromTitle();
      return true;
    }
    if (action === 'select') { S.helpOpen = true; return true; }
    if (action === 'sysback') { sysBackFromTitle(); return true; }
    return true;
  }

  window.KPA_ACTION = function (action, isRepeat, keyCode, keyName) {
    try { unlockAudio(); } catch (e) {}
    isRepeat = !!isRepeat;
    var entry = {
      action: String(action || 'unknown'),
      name: String(keyName || ('code ' + (keyCode == null ? '?' : keyCode))),
      repeat: isRepeat,
      at: nowMs()
    };
    S.lastRaw = entry;
    S.rawLog.unshift(entry);
    if (S.rawLog.length > 30) S.rawLog.length = 30;

    if (S.diagOpen) {
      if (!isRepeat && (action === 'cancel' || action === 'sysback' || action === 'confirm' || action === 'start')) S.diagOpen = false;
      return true;
    }
    if (S.helpOpen) {
      if (!isRepeat && (action === 'cancel' || action === 'sysback' || action === 'confirm' || action === 'start' || action === 'select')) S.helpOpen = false;
      return true;
    }
    if (S.paused) return handlePause(action, isRepeat);

    if (mode === 'title') return handleTitle(action, isRepeat);
    if (mode === 'goal') {
      if (!isRepeat && (action === 'confirm' || action === 'start')) startLevel();
      else if (!isRepeat && (action === 'cancel' || action === 'sysback')) toTitle();
      else if (action === 'select') S.helpOpen = true;
      return true;
    }
    if (mode === 'play') {
      if (isRepeat) return true;
      if (action === 'confirm' || action === 'down') { dropClaw(); return true; }
      if (action === 'x' || action === 'up') { useDynamite(); return true; }
      if (action === 'left' || action === 'right' || action === 'l1' || action === 'r1') { quickRetract(); return true; }
      if (action === 'cancel' || action === 'start' || action === 'sysback') { openPause(); return true; }
      if (action === 'select') { S.helpOpen = true; return true; }
      return true;
    }
    if (mode === 'result') {
      if (isRepeat) return true;
      if (action === 'confirm' || action === 'start') {
        if (resultOk) { buildShop(); ensureShopSel(); } else resetRun();
      } else if (action === 'cancel' || action === 'sysback') toTitle();
      else if (action === 'select') S.helpOpen = true;
      return true;
    }
    if (mode === 'shop') {
      if (shopExitTimer > 0) return true;
      if (action === 'left' || action === 'up') {
        if (shopItems.length > 0) { ensureShopSel(); shopSel = (shopSel + shopItems.length - 1) % shopItems.length; }
        return true;
      }
      if (action === 'right' || action === 'down') {
        if (shopItems.length > 0) { ensureShopSel(); shopSel = (shopSel + 1) % shopItems.length; }
        return true;
      }
      if (isRepeat) return true;
      if (action === 'confirm') { buySelected(); return true; }
      if (action === 'cancel' || action === 'start' || action === 'sysback') { leaveShop(); return true; }
      if (action === 'select') { S.helpOpen = true; return true; }
      return true;
    }
    if (mode === 'win') {
      if (!isRepeat && (action === 'confirm' || action === 'start')) resetRun();
      else if (!isRepeat && (action === 'cancel' || action === 'sysback')) toTitle();
      return true;
    }
    return true;
  };

  window.KPA_SYSTEM_PAUSE = function () {
    if (mode === 'play' && !S.paused && !S.helpOpen && !S.diagOpen) {
      S.paused = true;
      S.pauseIndex = 0;
    }
  };

  window.KPA = {
    blocksUpdate: function () { return S.paused || S.helpOpen || S.diagOpen; },
    drawOverlay: drawOverlay,
    isMuted: function () { return S.muted; },
    isPaused: function () { return S.paused; },
    state: S
  };

  window.KPA_DEVICE = function (text) { S.deviceLabel = String(text || ''); };
})();
