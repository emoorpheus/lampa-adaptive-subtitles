
    // ---------- Инициализация ----------
    var inited = false;

    function init() {
        if (inited) return;
        inited = true;
        function step(name, fn) {
            try { fn(); } catch (e) { log('init ' + name + ' failed:', e && e.message); }
        }
        step('settings', addSettings);
        step('webos', hookWebos);
        step('style', function () { applyStyle(); });
        step('player', function () {
            Lampa.Player.listener.follow('start', onStart);
            Lampa.Player.listener.follow('destroy', onDestroy);
        });
        step('key', bindKey);
        step('journal', function () {
            if (typeof window.addEventListener === 'function') {
                window.addEventListener('pagehide', function () { Journal.flush(); });
            }
            if (document && typeof document.addEventListener === 'function') {
                document.addEventListener('visibilitychange', function () {
                    if (document.visibilityState === 'hidden') Journal.flush();
                });
            }
        });
        var scr = screenInfo();
        log('v' + VERSION + ' initialized' + (webosOrigRequest ? ' | webOS' : '') + ' | display: ' + (scr.range || 'unknown') +
            ' | HDR decoder: ' + (scr.decoder === null ? 'unknown' : (scr.decoder ? 'yes' : 'no')) + (scr.blocks ? ' | HDR shown as SDR (' + scr.blocks + ')' : ''));
    }

    // Экспорт для других плагинов, отладки и тестов
    window.AdaptiveSubs = {
        version: VERSION,
        detect: detectFromText,
        kind: kindFromText,
        state: current,
        set: function (p) {
            lookupToken++;
            applyKind(p === 'hdr' ? 'hdr' : 'sdr', 'manual');
            announce(false);
        },
        toggle: toggleProfile,
        screen: screenInfo,
        webos: function () { return !!webosOrigRequest; },
        _test: {
            evaluate: evaluate,
            buildCss: buildCss,
            applyKind: applyKind,
            torrServerTarget: torrTarget,
            sameOrigin: sameOrigin,
            kindFromStreams: kindFromStreams,
            kindFromHls: kindFromHls,
            kindFromData: kindFromData,
            levelFor: levelFor,
            screenBlocksHdr: screenBlocksHdr,
            keyCodeOf: keyCodeOf,
            resetScreen: function () { hdrDecoder = undefined; },
            toneFor: toneFor,
            overrideKey: overrideKey,
            describeData: describeData,
            getOverride: getOverride,
            getOverrideKind: getOverrideKind,
            setOverride: setOverride,
            torrCache: torrCache,
            hlsCache: hlsCache,
            sharedFfp: sharedFfp,
            inspectWebos: inspectWebos,
            webosOpacity: webosOpacity,
            applyWebos: applyWebos,
            lampaOpacity: function () { return lampaOpacity; },
            onStart: onStart,
            onDestroy: onDestroy,
            init: init,
            I18n: I18n,
            I18N: I18N,
            I18N_LANGS: I18N_LANGS,
            tr: tr,
            Journal: Journal,
            Report: Report,
            scrub: scrub
        }
    };

    if (window.appready) init();
    else Lampa.Listener.follow('app', function (e) { if (e && e.type === 'ready') init(); });
})();
