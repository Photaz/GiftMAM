// ==UserScript==
// @name         GiftMAM
// @namespace    https://github.com/Photaz/GiftMAM
// @version      3.2.2
// @description  Gift Many A Mouse Reforged
// @author       Photaz
// @match        https://www.myanonamouse.net/*
// @exclude      https://www.myanonamouse.net/login.php*
// @updateURL    https://github.com/Photaz/GiftMAM/raw/main/GiftMAM.user.js
// @downloadURL  https://github.com/Photaz/GiftMAM/raw/main/GiftMAM.user.js
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_setValues
// @grant        GM_getValues
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM_getResourceURL
// @icon         https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/main.svg
// @resource     iconCheese https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/cheese-wedge.svg
// @resource     iconGift https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/gift.svg
// @resource     iconTrap https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/mouse-trap.svg
// @resource     iconMouse https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/mouse.svg
// @resource     iconMain https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/main.svg
// @resource     iconMainTp https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/main-tp.svg
// @resource     iconSettings https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/settings.svg
// @resource     iconMinimize https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/minimize.svg
// @resource     iconApi https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/api.svg
// @resource     iconUi https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/ui.svg
// @resource     iconData https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/data.svg
// @resource     iconAudit https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/audit.svg
// @resource     iconReset https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/reset.svg
// @resource     iconVault https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/vault.svg
// @resource     iconLotto https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/lotto.svg
// @resource     iconStop https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/stop.svg
// @resource     iconBuy https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/buy.svg
// @resource     iconCrown https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/crown.svg
// @resource     iconLoad https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/loading.svg
// @resource     iconLock https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/lock.svg
// @resource     iconRefresh https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/refresh.svg
// @resource     iconError https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/error.svg
// @resource     iconCheck https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/check.svg
// @resource     iconBack https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/back.svg
// @resource     iconSearch https://raw.githubusercontent.com/Photaz/GiftMAM/refs/heads/main/assets/search.svg
// @connect      api.github.com
// @connect      raw.githubusercontent.com
// ==/UserScript==

(async function() {
    'use strict';

// Shadow fetch to ensure Firefox-based extension contexts resolve relative URLs against the site origin
    const originalFetch = window.fetch;
    const fetch = (resource, options) => {
        if (typeof resource === 'string' && resource.startsWith('/')) {
            resource = window.location.origin + resource;
        }
        return originalFetch(resource, options);
    };

    // Prevent Tampermonkey from double-executing the script inside hidden iframes
    if (window.top !== window.self) return;

    // ==========================================
    // 1. CSS INJECTION (Adaptive Theming & Shadows)
    // ==========================================
    GM_addStyle(`
        :root {
            /* Theme Hooks with fallbacks */
            --site-bg: var(--secondary-background, #131313);
            --site-text: var(--main-text-color, #eee);

            /* 98 / 94 / 96 Tier Proportions */
            --mam-bg: color-mix(in srgb, var(--site-bg) 98%, var(--site-text));
            --mam-bg-sec: color-mix(in srgb, var(--site-bg) 94%, var(--site-text));
            --mam-bg-tertiary: color-mix(in srgb, var(--site-bg) 96%, var(--site-text));

            /* Mid-tone gray mix that avoids black/white clipping paths */
            --mam-border: color-mix(in srgb, var(--site-bg) 75%, #777);

            --mam-text: var(--site-text);
            --mam-text-muted: color-mix(in srgb, var(--site-text) 60%, transparent);
            --mam-accent-rgb: 0, 230, 118;
            /* Fallback solid color */
            --mam-accent: rgb(var(--mam-accent-rgb));

            /* Shared universal shadow arrays for legibility */
            --mam-shadow-text: 0 1px 2px rgba(0,0,0,0.5);
            --mam-shadow-emoji: drop-shadow(1px 1px 0px rgba(0,0,0,0.4)) drop-shadow(-1px -1px 0px rgba(0,0,0,0.4)) drop-shadow(1px -1px 0px rgba(0,0,0,0.4)) drop-shadow(-1px 1px 0px rgba(0,0,0,0.4));
            --mam-shadow-box: 0 4px 15px rgba(0,0,0,0.4);
        }

        a.mam-gifted-user,
        a.mam-gifted-user span {
            color: #bbaa77 !important;
            font-weight: bold !important;
        }
        a.mam-invalid-user,
        a.mam-invalid-user span {
            text-decoration: line-through !important;
        }
        a.mam-optout-user,
        a.mam-optout-user span {
            color: #888e99 !important;
            text-decoration: line-through !important;
            opacity: 0.75;
        }

        #mam-gift-panel {
            position: fixed;
            bottom: 5px;
            right: 35px;
            width: 300px;
            background: var(--mam-bg);
            color: var(--mam-text);
            border: 1px solid var(--mam-border);
            border-radius: 8px;
            font-family: 'Segoe UI', sans-serif;
            font-size: 13px;
            z-index: 9999;
            box-shadow: var(--mam-shadow-box);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            /* Snaps dimensions instantly to avoid flexbox layout jank while fading shadows */
            transition: opacity 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
        }

        /* --- HEADER & CONTROLS --- */
        .mam-header {
            background: var(--mam-bg-tertiary);
            padding: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid var(--mam-border);
        }
        .mam-title {
            margin: 0; font-size: 15px; font-weight: bold;
            display: flex; align-items: center; gap: 6px;
            color: #5EB9FF;
        }
        .mam-title-icon {
            cursor: pointer;
            filter: var(--mam-shadow-emoji);
            display: inline-block;
            transition: transform 0.2s;
        }
        .mam-header-controls button {
            background: none; border: none; color: var(--mam-text);
            cursor: pointer; font-size: 16px; padding: 0 4px;
            filter: var(--mam-shadow-emoji);
            opacity: 0.7;
            transition: opacity 0.2s;
        }
        .mam-header-controls button:hover { opacity: 1; }

        /* --- VIEWS & LOG --- */
        .mam-view {
            height: 140px; overflow-y: auto; overflow-x: hidden;
            background: var(--mam-bg-sec);
            display: none;
        }
        .mam-view.active { display: block; }

        #mam-view-main { position: relative; overflow: hidden; }
        .mam-log-container {
            padding: 8px; font-family: monospace; font-size: 11px;
            color: var(--mam-text-muted);
            height: 100%; overflow-y: auto; box-sizing: border-box;
        }
        .mam-log-container > div { margin-bottom: 2px; }

        .mam-refresh-btn {
            position: absolute; top: 6px; right: 8px;
            background: none; border: none; cursor: pointer;
            padding: 0 4px; color: var(--mam-text);
            opacity: 0.7; display: flex; align-items: center; justify-content: center;
            transition: opacity 0.2s;
            filter: var(--mam-shadow-emoji);
        }
        .mam-exit-btn {
            background: none; border: none; cursor: pointer;
            padding: 0 4px; color: var(--mam-text);
            opacity: 0.7; display: flex; align-items: center; justify-content: center;
            transition: opacity 0.2s;
            filter: var(--mam-shadow-emoji);
        }
        .mam-refresh-btn:hover, .mam-exit-btn:hover { opacity: 1; }
        .mam-refresh-btn img { width: 14px; height: 14px; }
        .mam-exit-btn img { width: 16px; height: 16px; display: block; pointer-events: none; }

        /* --- SETTINGS ROW STABILITY --- */
        .mam-settings-container, .mam-about-container {
            padding: 4px 10px; font-size: 12px;
            display: flex; flex-direction: column; gap: 0;
            box-sizing: border-box; height: 100%;
        }
        .mam-setting-row {
            display: flex; justify-content: space-between; align-items: center;
            height: 27px; flex-shrink: 0; margin: 0;
        }
        .mam-setting-row label, .mam-setting-row .mam-label-text { color: var(--mam-text); }
        .mam-settings-container strong, .mam-about-container h4 { color: var(--mam-text); }

        /* Standardized Setting Controls */
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
            -webkit-appearance: none; margin: 0;
        }
        input[type="number"] { -moz-appearance: textfield; }

        .mam-setting-row input[type="text"], .mam-setting-row input[type="number"], .mam-setting-row select, .mam-toolbar select {
            background: var(--mam-bg); color: var(--mam-text);
            border: 1px solid var(--mam-border); border-radius: 3px;
            padding: 4px 6px; font-family: inherit; font-size: 11px;
            width: 60px; box-sizing: border-box; text-align: right;
        }
        .mam-setting-row select { text-align: right; text-align-last: right; direction: ltr; }
        .mam-setting-row select option { text-align: right; direction: ltr; }

        /* Segmented Controls (Replaces Dropdowns) */
        .mam-segment-grid {
            display: flex; justify-content: space-between; width: 110px; gap: 2px;
            background: var(--mam-bg-sec); border: 1px solid var(--mam-border);
            border-radius: 3px; overflow: hidden; padding: 1px; box-sizing: border-box;
        }
        .mam-segment {
            flex: 1; text-align: center; padding: 4px 0; font-size: 10px; cursor: pointer;
            color: var(--mam-text-muted); transition: 0.2s; user-select: none;
        }
        .mam-segment.active {
            background: rgba(94, 185, 255, 0.15); color: #5EB9FF; font-weight: bold;
        }

        /* Compact 40px Toggles */
        .mam-toggle {
            position: relative; display: inline-block; width: 40px; height: 20px;
        }
        .mam-toggle input { opacity: 0; width: 0; height: 0; }
        .mam-slider {
            position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0;
            background-color: var(--mam-bg); border: 1px solid var(--mam-border);
            transition: .2s; border-radius: 10px;
        }
        .mam-slider:before {
            position: absolute; content: ""; height: 14px; width: 14px;
            left: 2px; bottom: 2px; background-color: var(--mam-text-muted);
            transition: .2s; border-radius: 50%; z-index: 2;
        }

        input:checked + .mam-slider { border-color: #5EB9FF; background: rgba(94, 185, 255, 0.1); }
        input:checked + .mam-slider:before { transform: translateX(20px); background-color: #5EB9FF; }

        /* Settings Headers & Buttons */
        .mam-section-header {
            display: flex; justify-content: space-between; align-items: center;
            margin: 0; border-bottom: 1px solid var(--mam-border);
            padding-bottom: 2px; color: var(--mam-text); font-weight: bold; font-size: 11px; text-transform: uppercase;
            height: 24px; flex-shrink: 0; box-sizing: border-box;
        }
        .mam-section-header-left { display: flex; align-items: center; gap: 4px; }
        .mam-section-header-right { display: flex; align-items: center; gap: 8px; }

        .mam-audit-btn {
            background: none; border: none; cursor: pointer; padding: 0; margin: 0;
            display: flex; align-items: center; justify-content: center; opacity: 0.7;
            transition: opacity 0.2s; filter: var(--mam-shadow-emoji);
        }
        .mam-audit-btn:hover { opacity: 1; }

        .mam-audit-log-container {
            padding: 8px; font-family: monospace; font-size: 11px;
            color: var(--mam-text-muted); height: 100%; overflow-y: auto; box-sizing: border-box;
        }
        .mam-audit-day { color: #5EB9FF; font-weight: bold; margin-top: 8px; margin-bottom: 2px; }
        .mam-audit-day:first-child { margin-top: 0; }
        .mam-audit-entry { display: flex; gap: 8px; margin-left: 4px; }
        .mam-audit-time { color: var(--mam-text-muted); opacity: 0.8; }
        .mam-audit-desc { color: var(--mam-text); }

        #mam-view-audit, #mam-view-changelog { position: relative; }
        #mam-view-audit.active, #mam-view-changelog.active { display: flex; flex-direction: column; }
        .mam-section-header:first-child { margin-top: 0; }
        .mam-btn {
            background: var(--mam-bg-tertiary); color: var(--mam-text); border: 1px solid var(--mam-border);
            border-radius: 3px; padding: 4px 8px; cursor: pointer; font-size: 11px;
            box-sizing: border-box; height: 24px; line-height: 1;
        }
        .mam-btn:hover { background: var(--mam-bg-sec); }
        .mam-btn-danger { background: #d32f2f; color: #fff; border-color: #b71c1c; }
        .mam-btn-danger:hover { background: #b71c1c; }

        /* Hover Utilities to bypass inline CSP violations */
        .mam-hover-scale { transition: transform 0.2s; }
        .mam-hover-scale:hover { transform: scale(1.15); }
        .mam-hover-opacity { opacity: 0.5; transition: opacity 0.2s; }
        .mam-hover-opacity:hover { opacity: 1; }
        .mam-hover-underline { text-decoration: none; }
        .mam-hover-underline:hover { text-decoration: underline; }

        /* Verification Helper */
        .mam-verify-btn { display: inline-flex; align-items: center; justify-content: center; }
        .mam-verify-btn img { filter: var(--mam-shadow-emoji); }

        /* UI Position Overrides */
        #mam-gift-panel.pos-top-left { top: 15px; left: calc(1% + 15px); bottom: auto; right: auto; }
        #mam-gift-panel.pos-top-right { top: 15px; right: calc(1% + 15px); bottom: auto; left: auto; }
        #mam-gift-panel.pos-bottom-left { bottom: 15px; left: calc(1% + 15px); top: auto; right: auto; }
        #mam-gift-panel.pos-bottom-right { bottom: 15px; right: calc(1% + 15px); top: auto; left: auto; }

        /* Position Flex Row Widget */
        .mam-pos-grid {
            display: flex; justify-content: space-between; width: 84px; gap: 2px;
            border: none !important; background: none !important; padding: 0 !important;
        }
        .mam-pos-box {
            width: 24px; height: 24px; border: 1px solid var(--mam-border); background: var(--mam-bg);
            cursor: pointer; border-radius: 2px; display: flex; align-items: center; justify-content: center;
            opacity: 0.5; transition: 0.2s; box-sizing: border-box;
        }
        .mam-pos-box img { width: 14px; height: 14px; pointer-events: none; filter: grayscale(1) brightness(1.5); transition: transform 0.15s ease; }
        .mam-pos-box[data-val="top-left"] img { transform: rotate(45deg); }
        .mam-pos-box[data-val="top-right"] img { transform: rotate(135deg); }
        .mam-pos-box[data-val="bottom-right"] img { transform: rotate(225deg); }
        .mam-pos-box[data-val="bottom-left"] img { transform: rotate(315deg); }
        .mam-pos-box.active { border-color: #5EB9FF; background: rgba(94, 185, 255, 0.2); opacity: 1; }
        .mam-pos-box.active img { filter: none; }

        /* --- TOOLBAR (BOTTOM) --- */
        .mam-toolbar {
            display: flex; justify-content: space-between; align-items: center;
            padding: 6px 8px; background: var(--mam-bg-tertiary);
            border-top: 1px solid var(--mam-border);
        }
        .mam-stats { display: flex; gap: 12px; font-weight: bold; font-size: 12px; }
        .mam-stats span { display: flex; align-items: center; gap: 4px; }

        .mam-emoji { filter: var(--mam-shadow-emoji); display: inline-block; }

        .mam-btn-run {
            background: rgba(var(--mam-accent-rgb), 0.25); border: none; border-radius: 50%;
            width: 32px; height: 32px; padding: 0; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; font-size: 14px;
            filter: var(--mam-shadow-emoji);
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            transition: background 0.2s;
        }
        .mam-btn-run:hover { background: #45a049; }
        .mam-btn-run.stopping { background: #EF5350; }
        .mam-btn-run.stopping:hover { background: #E57373; }

        /* Log Container & Item Spacing */
        .mam-log-container { padding-right: 20px; }

        /* Stacked drop-shadows to outline the SVG and separate it from the background */
        #btn-run img {
            filter: drop-shadow(1px 1px 0px rgba(0,0,0,0.4))
                    drop-shadow(-1px -1px 0px rgba(0,0,0,0.4))
                    drop-shadow(1px -1px 0px rgba(0,0,0,0.4))
                    drop-shadow(-1px 1px 0px rgba(0,0,0,0.4));
        }

        /* --- MINIMIZED STATE --- */
        #mam-gift-panel {
            /* Base variable to track liquid fill level */
            --mam-progress: 0%;
            --mam-fill-color: #3498DB;
        }

        #mam-gift-panel.minimized {
            width: 60px; height: 60px; border-radius: 50%;
            cursor: pointer; display: flex; align-items: center; justify-content: center;
            padding: 0;
            border: none;
            box-shadow: var(--mam-shadow-box);
            /* Inherits the dark panel background natively to eliminate the white-flash alpha interpolation */
        }
        #mam-gift-panel.minimized > * { display: none; }
        #mam-min-icon { display: none; }

        #mam-gift-panel.minimized #mam-min-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: 100%;
            border-radius: 50%;
        }

        #mam-gift-panel.minimized #mam-min-icon img {
            width: 60px !important;
            height: 60px !important;
            border-radius: 50%;
            filter: none;
            /* SVG fill level mapped via JS variable to prevent visual bleeding at 0% */
            background: linear-gradient(
                to top,
                var(--mam-fill-color) var(--mam-progress),
                #111 var(--mam-progress)
            );
        }
    `);


    // ==========================================
    // 2. HTML TEMPLATE (Local Resource SVGs)
    // ==========================================
    const icons = {
        cheese:   GM_getResourceURL('iconCheese'),
        gift:     GM_getResourceURL('iconGift'),
        trap:     GM_getResourceURL('iconTrap'),
        mouse:    GM_getResourceURL('iconMouse'),
        main:     GM_getResourceURL('iconMainTp'),
        settings: GM_getResourceURL('iconSettings'),
        minimize: GM_getResourceURL('iconMinimize'),
        api:      GM_getResourceURL('iconApi'),
        ui:       GM_getResourceURL('iconUi'),
        data:     GM_getResourceURL('iconData'),
        audit:    GM_getResourceURL('iconAudit'),
        reset:    GM_getResourceURL('iconReset'),
        vault:    GM_getResourceURL('iconVault'),
        lotto:    GM_getResourceURL('iconLotto'),
        stop:     GM_getResourceURL('iconStop'),
        buy:      GM_getResourceURL('iconBuy'),
        crown:    GM_getResourceURL('iconCrown'),
        load:     GM_getResourceURL('iconLoad'),
        lock:     GM_getResourceURL('iconLock'),
        refresh:  GM_getResourceURL('iconRefresh'),
        error:    GM_getResourceURL('iconError'),
        check:    GM_getResourceURL('iconCheck'),
        back:    GM_getResourceURL('iconBack'),
        search:  GM_getResourceURL('iconSearch'),
    };

    const logIcon = (name, size = 11) => `<img src="${icons[name]}" style="width: ${size}px; height: ${size}px; vertical-align: text-bottom; margin-right: 4px; filter: drop-shadow(1px 1px 0px rgba(0,0,0,0.5));">`;

    const panelHTML = `
        <div id="mam-min-icon" class="mam-emoji"><img src="${icons.main}" style="width: 24px; height: 24px; vertical-align: middle;"></div>

        <div class="mam-header">
            <h3 class="mam-title">
                <span class="mam-title-icon mam-emoji mam-hover-scale" id="btn-about-title" title="About"><img src="${icons.main}" style="width: 20px; height: 20px; vertical-align: bottom;"></span>GiftMAM
                <a href="/millionaires/donate.php" target="_blank" id="btn-vault-alert" class="mam-emoji mam-hover-scale" title="Vault Reminder (Click to donate)" style="display: none; margin-left: 8px;"><img src="${icons.vault}" style="width: 16px; height: 16px; vertical-align: middle;"></a>
                <a href="/play_lotto.php" target="_blank" id="btn-lotto-alert" class="mam-emoji mam-hover-scale" title="Lotto Reminder (Click to enter)" style="display: none; margin-left: 4px;"><img src="${icons.lotto}" style="width: 16px; height: 16px; vertical-align: middle;"></a>
                <a href="#" target="_blank" id="btn-vip-alert" class="mam-emoji mam-hover-scale" title="Renew VIP (Click to open profile & renew)" style="display: none; margin-left: 4px;"><img src="${icons.crown}" style="width: 16px; height: 16px; vertical-align: middle;"></a>
            </h3>
            <div class="mam-header-controls" style="display: flex; align-items: center;">
                <button id="btn-settings" class="mam-emoji" title="Settings"><img src="${icons.settings}" style="width: 18px; height: 18px; vertical-align: middle;"></button>
                <button id="btn-minimize" class="mam-emoji" title="Minimize"><img src="${icons.minimize}" style="width: 18px; height: 18px; vertical-align: middle;"></button>
            </div>
        </div>

        <div class="mam-view active" id="mam-view-main">
            <button class="mam-refresh-btn" title="Refresh"><img src="${icons.refresh}" alt="refresh"></button>
            <div class="mam-log-container"></div>
        </div>

        <div class="mam-view" id="mam-view-settings">
            <div class="mam-settings-container" style="justify-content: center; gap: 4px; padding: 12px 10px;">
                <button class="mam-btn mam-menu-btn" data-target="setGifting" style="display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; height: 26px;"><span class="mam-emoji" style="display:flex;"><img src="${icons.gift}" style="width: 14px; height: 14px;"></span> Gifting</button>
                <button class="mam-btn mam-menu-btn" data-target="setApi" style="display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; height: 26px;"><span class="mam-emoji" style="display:flex;"><img src="${icons.api}" style="width: 16px; height: 16px;"></span> Store & API</button>
                <div style="display: flex; gap: 8px;">
                    <button class="mam-btn mam-menu-btn" data-target="setUiWidget" style="flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 12px; height: 26px;"><span class="mam-emoji" style="display:flex;"><img src="${icons.ui}" style="width: 14px; height: 14px;"></span> Panel UI</button>
                    <button class="mam-btn mam-menu-btn" data-target="setUiSite" style="flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 12px; height: 26px;"><span class="mam-emoji" style="display:flex;"><img src="${icons.ui}" style="width: 14px; height: 14px;"></span> Site UI</button>
                </div>
                <button class="mam-btn mam-menu-btn" data-target="setData" style="display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; height: 26px;"><span class="mam-emoji" style="display:flex;"><img src="${icons.data}" style="width: 16px; height: 16px;"></span> Data Management</button>
            </div>
        </div>

        <div class="mam-view" id="mam-view-set-gifting">
            <div class="mam-settings-container">
                <div class="mam-section-header">
                    <div class="mam-section-header-left"><span class="mam-emoji"><img src="${icons.gift}" style="width: 14px; height: 14px; vertical-align: middle;"></span> Gifting</div>
                    <div class="mam-section-header-right">
                        <div id="mam-ui-daily-gifts" style="color: var(--mam-text); font-weight: normal; font-size: 10px; text-transform: none;">Today: 0 / 0</div>
                        <button class="mam-exit-btn btn-back-settings" title="Back to Settings"><img src="${icons.back}"></button>
                </div>
                </div>
                <div class="mam-setting-row">
                    <label for="mam-cfg-amount" title="Accepts 5-1000 or 'Max'">Default Gift Amount:</label>
                    <input type="text" id="mam-cfg-amount" placeholder="100" maxlength="6">
                </div>
                <div class="mam-setting-row">
                    <label for="mam-cfg-reserve">Minimum BP Reserve:</label>
                    <input type="number" id="mam-cfg-reserve" min="1000" max="999999">
                </div>
                <div class="mam-setting-row">
                    <label for="mam-cfg-soft-cap" title="Max automated batch gifts per day (0 = Unlimited)">Daily Soft Limit:</label>
                    <input type="number" id="mam-cfg-soft-cap" min="0" placeholder="0">
                </div>
                <div class="mam-setting-row">
                    <span class="mam-label-text">Social Gifting:</span>
                    <div class="mam-segment-grid" id="mam-cfg-social-gifting" style="width: 120px;">
                        <div class="mam-segment" data-val="Shoutbox">Shoutbox</div>
                        <div class="mam-segment" data-val="Forum">Forum</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="mam-view" id="mam-view-set-api">
            <div class="mam-settings-container">
                <div class="mam-section-header">
                    <div class="mam-section-header-left"><span class="mam-emoji"><img src="${icons.api}" style="width: 16px; height: 16px; vertical-align: middle;"></span> Store & API</div>
                    <div class="mam-section-header-right">
                        <button class="mam-audit-btn" id="btn-open-audit" title="View Audit Log"><img src="${icons.audit}" style="width: 14px; height: 14px;"></button>
                        <button class="mam-exit-btn btn-back-settings" title="Back to Settings"><img src="${icons.back}"></button>
                    </div>
                </div>
                <div class="mam-setting-row">
                    <span class="mam-label-text">Buy Amount:</span>
                    <div class="mam-segment-grid" id="mam-cfg-buy-amount">
                        <div class="mam-segment" data-val="Off">Off</div>
                        <div class="mam-segment" data-val="50GB">50</div>
                        <div class="mam-segment" data-val="100GB">100</div>
                        <div class="mam-segment" data-val="Max">Max</div>
                    </div>
                </div>
                <div class="mam-setting-row" id="row-buy-when">
                    <label for="mam-cfg-buy-when">Buy When ≥:</label>
                    <input type="number" id="mam-cfg-buy-when" min="1000" max="999999">
                </div>
                <div class="mam-setting-row">
                    <span class="mam-label-text">Alerts:</span>
                    <div class="mam-segment-grid" id="mam-cfg-store-automations" style="width: 120px;">
                        <div class="mam-segment" data-val="Vault" title="Vault reminder icon">Vault</div>
                        <div class="mam-segment" data-val="Lotto" title="Lotto reminder icon">Lotto</div>
                        <div class="mam-segment" data-val="VIP" title="VIP expiration reminder icon">VIP</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="mam-view" id="mam-view-set-ui-widget">
            <div class="mam-settings-container">
                <div class="mam-section-header">
                    <div class="mam-section-header-left"><span class="mam-emoji"><img src="${icons.ui}" style="width: 14px; height: 14px; vertical-align: middle;"></span> Panel UI</div>
                    <button class="mam-exit-btn btn-back-settings" title="Back to Settings"><img src="${icons.back}"></button>
                </div>
                <div class="mam-setting-row">
                    <span class="mam-label-text">Position:</span>
                    <div class="mam-pos-grid" id="mam-cfg-position">
                        <div class="mam-pos-box" data-val="top-left"><img src="${icons.back}"></div>
                        <div class="mam-pos-box" data-val="top-right"><img src="${icons.back}"></div>
                        <div class="mam-pos-box" data-val="bottom-left"><img src="${icons.back}"></div>
                        <div class="mam-pos-box active" data-val="bottom-right"><img src="${icons.back}"></div>
                    </div>
                </div>
                <div class="mam-setting-row">
                    <span class="mam-label-text">Minimize:</span>
                    <div class="mam-segment-grid" id="mam-cfg-auto-minimize" style="width: 120px;">
                        <div class="mam-segment" data-val="Index">Index</div>
                        <div class="mam-segment" data-val="New">New</div>
                        <div class="mam-segment" data-val="Other">Other</div>
                    </div>
                </div>
                <div class="mam-setting-row">
                    <span class="mam-label-text">Hide:</span>
                    <div class="mam-segment-grid" id="mam-cfg-auto-hide" style="width: 80px;">
                        <div class="mam-segment" data-val="Index">Index</div>
                        <div class="mam-segment" data-val="Other">Other</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="mam-view" id="mam-view-set-ui-site">
            <div class="mam-settings-container">
                <div class="mam-section-header">
                    <div class="mam-section-header-left"><span class="mam-emoji"><img src="${icons.ui}" style="width: 14px; height: 14px; vertical-align: middle;"></span> Site UI</div>
                    <button class="mam-exit-btn btn-back-settings" title="Back to Settings"><img src="${icons.back}"></button>
                </div>
                <div class="mam-setting-row">
                    <label for="mam-cfg-hide-news">Click to Hide News:</label>
                    <div style="display: flex; gap: 8px; align-items: center;">
                        <button id="btn-reset-news" class="mam-emoji mam-hover-opacity" title="Reset Dismissed News" style="background: none; border: none; cursor: pointer; padding: 0; display: flex; align-items: center;"><img src="${icons.reset}" style="width: 18px; height: 18px;"></button>
                        <label class="mam-toggle"><input type="checkbox" id="mam-cfg-hide-news"><span class="mam-slider"></span></label>
                    </div>
                </div>
                <div class="mam-setting-row">
                    <label for="mam-cfg-compact">Compact Layout:</label>
                    <label class="mam-toggle"><input type="checkbox" id="mam-cfg-compact"><span class="mam-slider"></span></label>
                </div>
                <div class="mam-setting-row">
                    <label for="mam-cfg-support-links">Blend Support Links:</label>
                    <label class="mam-toggle"><input type="checkbox" id="mam-cfg-support-links"><span class="mam-slider"></span></label>
                </div>
            </div>
        </div>

        <div class="mam-view" id="mam-view-set-data">
            <div class="mam-settings-container">
                <div class="mam-section-header">
                    <div class="mam-section-header-left"><span class="mam-emoji"><img src="${icons.data}" style="width: 16px; height: 16px; vertical-align: middle;"></span> Data</div>
                    <button class="mam-exit-btn btn-back-settings" title="Back to Settings"><img src="${icons.back}"></button>
                </div>
                <div style="display: flex; gap: 6px; justify-content: space-between; margin-top: 4px;">
                    <button class="mam-btn" id="btn-export" style="flex: 1;">Export</button>
                    <button class="mam-btn" id="btn-import" style="flex: 1;">Import</button>
                    <button class="mam-btn mam-btn-danger" id="btn-wipe" style="flex: 1;">Wipe</button>
                </div>
            </div>
        </div>

        <div class="mam-view" id="mam-view-audit">
            <button class="mam-exit-btn" id="btn-close-audit" title="Back to Settings" style="position: absolute; top: 6px; right: 8px;">
                <img src="${icons.back}">
            </button>
            <div class="mam-audit-log-container" id="mam-audit-log">
                <!-- Mock log population -->
                <div class="mam-audit-day">[Monday]</div>
                <div class="mam-audit-entry"><span class="mam-audit-time">14:22:10</span><span class="mam-audit-desc">Bought 50GB</span></div>
                <div class="mam-audit-entry"><span class="mam-audit-time">09:15:00</span><span class="mam-audit-desc">Bought 100GB</span></div>

                <div class="mam-audit-day">[Sunday]</div>
                <div class="mam-audit-entry"><span class="mam-audit-time">22:40:05</span><span class="mam-audit-desc">Bought Max</span></div>
                <div class="mam-audit-entry"><span class="mam-audit-time">18:05:12</span><span class="mam-audit-desc">Bought 50GB</span></div>

                <div class="mam-audit-day">[Saturday]</div>
                <div class="mam-audit-entry"><span class="mam-audit-time">11:30:00</span><span class="mam-audit-desc">Bought 50GB</span></div>
                <div class="mam-audit-entry"><span class="mam-audit-time">08:20:45</span><span class="mam-audit-desc">Bought 100GB</span></div>
                <div class="mam-audit-entry"><span class="mam-audit-time">02:14:10</span><span class="mam-audit-desc">Bought 50GB</span></div>
            </div>
        </div>

        <div class="mam-view" id="mam-view-about">
            <div class="mam-about-container" style="text-align: center; position: relative; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between;">
                <button class="mam-audit-btn" id="btn-open-changelog" title="View Release Notes" style="position: absolute; top: 0; right: 0; padding: 4px;"><img src="${icons.audit}" style="width: 14px; height: 14px;"></button>
                <div>
                    <h4 style="color: #5EB9FF; margin: 0 0 2px 0; font-size: 13px;">Gift Many A Mouse v${typeof GM_info !== 'undefined' ? GM_info.script.version : 'Beta'}</h4>
                    <i style="color: #bbaa77; font-size: 11px;">Spread the cheese!</i>
                </div>

                <div style="display: flex; flex-direction: column; gap: 8px; margin: 8px 0;">
                    <div style="display: flex; justify-content: center; gap: 12px;">
                        <a href="/newUsers.php" class="mam-hover-underline" style="color: #5EB9FF; font-weight: bold;">New Users</a>
                        <span style="color: var(--mam-border);">|</span>
                        <a href="/millionaires/donate.php" class="mam-hover-underline" style="color: #5EB9FF; font-weight: bold;">Vault</a>
                        <span style="color: var(--mam-border);">|</span>
                        <a href="/play_lotto.php" class="mam-hover-underline" style="color: #5EB9FF; font-weight: bold;">Lotto</a>
                    </div>
                    <div style="display: flex; justify-content: center; gap: 12px;">
                        <a href="https://www.myanonamouse.net/f/t/92053/p/p1106541" target="_blank" class="mam-hover-underline" style="color: #5EB9FF;">Forum Post</a>
                        <span style="color: var(--mam-border);">|</span>
                        <a href="https://github.com/Photaz/GiftMAM" target="_blank" class="mam-hover-underline" style="color: #5EB9FF;">GitHub</a>
                    </div>
                </div>

                <div style="font-style: italic; color: #bbaa77; opacity: 0.8;">friendliness, warmth and sharing</div>
            </div>
        </div>

        <div class="mam-view" id="mam-view-changelog">
            <button class="mam-exit-btn" id="btn-close-changelog" title="Back to About" style="position: absolute; top: 6px; right: 8px;">
                <img src="${icons.back}">
            </button>
            <div class="mam-audit-log-container" id="mam-changelog-content" style="user-select: text;">
                <div style="color: var(--mam-text-muted); text-align: center; margin-top: 20px;">Loading release notes...</div>
            </div>
        </div>

        <div class="mam-toolbar">
            <select id="mam-limit-select" style="width: auto; min-width: 50px;">
                ${window.location.pathname !== '/newUsers.php'
                    ? '<option value="ALL">New</option>'
                    : '<option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option>'}
            </select>
            <div class="mam-stats">
                <span id="mam-ui-queue-wrap" title="Total Gifted"><span class="mam-emoji"><img src="${icons.mouse}" style="width: 18px; height: 18px; vertical-align: middle;"></span> <span id="mam-ui-queue" style="color:#66BB6A;">...</span></span>
                <span id="mam-ui-bp-wrap" title="Bonus Points"><span class="mam-emoji"><img src="${icons.cheese}" style="width: 18px; height: 18px; vertical-align: middle;"></span> <span id="mam-ui-bp" style="color:#CCAC5B;">...</span></span>
            </div>
            <button class="mam-btn-run mam-emoji" id="btn-run" title="Start Gifting"><img src="${icons.gift}" style="width: 16px; height: 16px; vertical-align: middle;"></button>
        </div>
    `;

    // ==========================================
    // 3. CORE SYSTEMS, STATE & CONCURRENCY
    // ==========================================

    const Thread = {
        tasks: new Set(),
        timerId: null,
        init() {
            // Replaced Blob Worker with a recursive self-adjusting timeout to bypass CSP restrictions.
            // When backgrounded, browsers throttle this to ~1000ms, which is still perfectly acceptable
            // for our absolute delta checks.
            const tick = () => {
                const now = Date.now();
                for (const task of this.tasks) {
                    if (now >= task.target) {
                        if (!task.recurring) this.tasks.delete(task);
                        else task.target = now + task.interval;
                        task.cb();
                    }
                }
                this.timerId = setTimeout(tick, 250);
            };
            tick();
        },
        sleep(ms) {
            return new Promise(resolve => {
                this.tasks.add({ target: Date.now() + ms, cb: resolve, recurring: false });
            });
        },
        setInterval(cb, ms) {
            const task = { target: Date.now() + ms, interval: ms, cb, recurring: true };
            this.tasks.add(task);
            return task;
        },
        clearInterval(task) {
            if (task) this.tasks.delete(task);
        }
    };

    const WakeLock = {
        isAcquired: false,
        screenLock: null,
        pc1: null,
        pc2: null,
        heartbeatTimer: null,

        async acquire() {
            if (this.isAcquired) return;
            this.isAcquired = true;

            if ('wakeLock' in navigator) {
                try {
                    this.screenLock = await navigator.wakeLock.request('screen');
                } catch (err) { }
            }

            if (!this.pc1) {
                try {
                    this.pc1 = new RTCPeerConnection();
                    this.pc2 = new RTCPeerConnection();

                    const dc1 = this.pc1.createDataChannel('keepalive');

                    this.pc1.onicecandidate = e => { if (e.candidate) this.pc2?.addIceCandidate(e.candidate); };
                    this.pc2.onicecandidate = e => { if (e.candidate) this.pc1?.addIceCandidate(e.candidate); };

                    const offer = await this.pc1.createOffer();
                    await this.pc1.setLocalDescription(offer);
                    await this.pc2.setRemoteDescription(offer);

                    const answer = await this.pc2.createAnswer();
                    await this.pc2.setLocalDescription(answer);
                    await this.pc1.setRemoteDescription(answer);

                    this.heartbeatTimer = setInterval(() => {
                        if (dc1.readyState === 'open') {
                            dc1.send('ping');
                        }
                    }, 2000);
                } catch (err) {}
            }
        },

        release() {
            this.isAcquired = false;
            if (this.screenLock) {
                this.screenLock.release();
                this.screenLock = null;
            }
            if (this.heartbeatTimer) {
                clearInterval(this.heartbeatTimer);
                this.heartbeatTimer = null;
            }
            if (this.pc1) {
                this.pc1.close();
                this.pc2.close();
                this.pc1 = null;
                this.pc2 = null;
            }
        }
    };

    // Centralized Memory and Sync Layout
    const StateManager = {
        myUid: null,
        myUsername: null,
        state: {
            isRunning: false,
            progress: 0,
            isLeader: false,
            leaderTabId: null,
            lastLeaderHeartbeat: 0,
            currentBP: null,
            config: {
                giftAmount: '100',
                minReserve: 15000,
                softCap: 0,
                limit: 'ALL',
                buyAmount: 'Off',
                buyWhen: 65000,
                storeAutomations: ['Vault', 'Lotto', 'VIP'],
                uiPosition: 'bottom-right',
                autoMinimize: [],
                autoHide: [],
                hideNews: false,
                compactLayout: false,
                supportLinks: false,
                socialGifting: ['Shoutbox', 'Forum']
            }
        },
        tabChannel: new BroadcastChannel('giftmam_concurrency'),
        myTabId: Math.random().toString(36).substring(2, 9),
        releaseLock: null,

        async acquireExecutionLock() {
            return new Promise(resolve => {
                navigator.locks.request('giftmam_execution', { ifAvailable: true }, async (lock) => {
                    if (!lock) return resolve(false);
                    resolve(true);
                    return new Promise(r => { this.releaseLock = r; });
                });
            });
        },

        releaseExecutionLock() {
            if (this.releaseLock) {
                this.releaseLock();
                this.releaseLock = null;
            }
        },

        updateBP(bp) {
            this.state.currentBP = bp;
            GM_setValue('mam_current_bp', bp);

            // Update Panel UI (##K Format)
            const uiBp = document.getElementById('mam-ui-bp');
            const uiBpWrap = document.getElementById('mam-ui-bp-wrap');
            if (uiBp && uiBpWrap) {
                if (bp === null) {
                    uiBp.textContent = '...';
                } else {
                    uiBp.textContent = (bp >= 1000) ? Math.floor(bp / 1000) + 'K' : bp.toString();
                    uiBpWrap.title = 'Bonus Points: ' + bp.toLocaleString('en-US');
                }
            }

            // Update Native Site UI (##### Format)
            const siteBP = document.getElementById('tmBP');
            if (siteBP && bp !== null) {
                siteBP.textContent = 'Bonus: ' + bp;
                siteBP.setAttribute('data-exact-b-p', bp.toString());
            }

            if (bp !== null && !this.state.isRunning && typeof Engine !== 'undefined') {
                Engine.checkUploadPurchase('organic');
            }
        },

       init() {
            // Hydrate ALL persistent configurations securely before any module reads them
            const stored = GM_getValues({
                giftAmount: '100',
                minReserve: 15000,
                softCap: 0,
                socialGifting: '["Shoutbox", "Forum"]',
                buyAmount: 'Off',
                buyWhen: 65000,
                storeAutomations: ['Vault', 'Lotto', 'VIP'],
                uiPosition: 'bottom-right',
                autoMinimize: '[]',
                autoHide: '[]',
                hideNews: false,
                compactLayout: false,
                supportLinks: false
            });

            this.state.config.giftAmount = stored.giftAmount;
            this.state.config.minReserve = parseInt(stored.minReserve, 10);
            this.state.config.softCap = parseInt(stored.softCap, 10) || 0;
            try { this.state.config.socialGifting = JSON.parse(stored.socialGifting); } catch(e) { this.state.config.socialGifting = ['Shoutbox', 'Forum']; }
            this.state.config.buyAmount = stored.buyAmount;
            this.state.config.buyWhen = parseInt(stored.buyWhen, 10);
            try { this.state.config.storeAutomations = JSON.parse(stored.storeAutomations); } catch(e) { this.state.config.storeAutomations = ['Vault', 'Lotto', 'VIP']; }
            this.state.config.uiPosition = stored.uiPosition;
            try {
                this.state.config.autoMinimize = typeof stored.autoMinimize === 'string' ? JSON.parse(stored.autoMinimize) : stored.autoMinimize;
            } catch (e) {
                this.state.config.autoMinimize = [];
            }
            try {
                this.state.config.autoHide = typeof stored.autoHide === 'string' ? JSON.parse(stored.autoHide) : stored.autoHide;
            } catch (e) {
                this.state.config.autoHide = [];
            }
            this.state.config.hideNews = stored.hideNews === true || stored.hideNews === 'Click' || stored.hideNews === 'Hide';
            this.state.config.compactLayout = stored.compactLayout;
            this.state.config.supportLinks = stored.supportLinks === true || stored.supportLinks === 'Blend';

            // Scrape self profile identity from top navigation
            const myInfoLink = document.querySelector('li.myInfo a[href*="/user/"], li.myInfo a[href*="/u/"]');
            if (myInfoLink) {
                const parsedSelf = parseProfileHref(myInfoLink.getAttribute('href'));
                if (parsedSelf.uid) {
                    this.myUid = parsedSelf.uid;
                    GM_setValue('mam_my_uid', this.myUid);
                }
                if (parsedSelf.username && !this.myUsername) {
                    this.myUsername = parsedSelf.username;
                    GM_setValue('mam_my_username', this.myUsername);
                }
            } else {
                this.myUid = GM_getValue('mam_my_uid', null);
            }

            const userMenu = document.getElementById('userMenu');
            if (userMenu) {
                const name = userMenu.childNodes[0]?.textContent?.trim();
                if (name) {
                    this.myUsername = name;
                    GM_setValue('mam_my_username', this.myUsername);
                }
            } else {
                this.myUsername = GM_getValue('mam_my_username', null);
            }

            // Scrape and initialize BP from native data attribute
            const domBP = document.getElementById('tmBP');
            let scrapedBP = null;
            if (domBP) {
                const attrVal = domBP.getAttribute('data-exact-b-p');
                if (attrVal) {
                    scrapedBP = parseInt(attrVal, 10);
                } else {
                    const match = domBP.textContent.match(/Bonus:\s*([\d,]+)/);
                    if (match) scrapedBP = parseInt(match[1].replace(/,/g, ''), 10);
                }
            }

            const cachedBP = parseInt(GM_getValue('mam_current_bp', '-1'), 10);

            if (scrapedBP !== null && !isNaN(scrapedBP)) {
                this.updateBP(scrapedBP);
                // Reset heartbeat schedule since organic navigation provided fresh DOM balance
                GM_setValue('mam_last_heartbeat', Date.now().toString());
            } else if (cachedBP !== -1) {
                this.updateBP(cachedBP);
            }

            // Fast graceful release on tab close
            window.addEventListener('pagehide', () => {
                if (this.state.isLeader) this.broadcast('LEADER_RELEASE');
            });

            // Listen for cross-tab events
            this.tabChannel.onmessage = (e) => this.handleTabMessage(e.data);

            // Sync UI state with native lock availability periodically
            Thread.setInterval(async () => {
                if (this.state.isLeader) return;
                try {
                    const lockState = await navigator.locks.query();
                    const isLocked = lockState.held && lockState.held.some(l => l.name === 'giftmam_execution');
                    if (!isLocked && this.state.leaderTabId) {
                        this.state.leaderTabId = null;
                        this.setExecutionUI('IDLE');
                    } else if (isLocked && !this.state.leaderTabId) {
                        this.state.leaderTabId = 'external';
                        this.setExecutionUI('LOCKED');
                    }
                } catch (err) {}
            }, 5000);
        },

        updateConfig(key, value) {
            this.state.config[key] = value;
            GM_setValue(key, typeof value === 'object' ? JSON.stringify(value) : value);
            window.dispatchEvent(new CustomEvent('mam-config-updated', { detail: { key, value } }));
        },

        broadcast(type, payload = {}) {
            this.tabChannel.postMessage({ type, payload, tabId: this.myTabId });
        },

        handleTabMessage(msg) {
            switch(msg.type) {
                case 'LEADER_CLAIM':
                    this.state.isLeader = false;
                    this.state.leaderTabId = msg.tabId;
                    this.setExecutionUI('LOCKED');
                    break;
                case 'LEADER_RELEASE':
                    if (this.state.leaderTabId === msg.tabId || this.state.leaderTabId === 'external') {
                        this.state.leaderTabId = null;
                        this.setExecutionUI('IDLE');
                        if (msg.payload) {
                            if (msg.payload.clearProgress) {
                                this.updateProgressBar(0, msg.payload.color || '#3498DB');
                            } else {
                                this.updateProgressBar(msg.payload.progress || 0, msg.payload.color || '#3498DB');
                            }
                        }
                    }
                    break;
                case 'PROGRESS_SYNC':
                    if (!this.state.isLeader) {
                        this.updateProgressBar(msg.payload.progress, msg.payload.color || '#3498DB');
                        if (msg.payload.bp !== undefined) this.updateBP(msg.payload.bp);
                    }
                    break;
                case 'DAILIES_UPDATE':
                    DailiesManager.updateUI();
                    break;
                case 'NOTIF_CLEARED':
                    if (typeof NotificationManager !== 'undefined') {
                        NotificationManager.hideLocal(msg.payload.type);
                    }
                    break;
                case 'LOGGER_SYNC':
                    if (msg.payload) {
                        const iconPrefix = msg.payload.icon ? `${logIcon(msg.payload.icon, 13)} ` : '';
                        Logger.log(`${iconPrefix}${msg.payload.msg}`);
                    }
                    break;
            }
        },

        setExecutionUI(status = null) {
            const btn = document.getElementById('btn-run');
            if (!btn) return;

            if (this.state.isRunning) {
                btn.disabled = false;
                btn.style.opacity = '1';
                btn.title = "Stop Gifting";
                return;
            }

            const isLocked = status === 'LOCKED' || (!this.state.isLeader && this.state.leaderTabId !== null && this.state.leaderTabId !== this.myTabId);
            if (isLocked) {
                btn.disabled = true;
                btn.style.opacity = '0.4';
                btn.title = "Running in another tab";
                return;
            }

            if (typeof DailyTracker !== 'undefined') {
                if (!DailyTracker.canGiftManual()) {
                    btn.disabled = true;
                    btn.style.opacity = '0.4';
                    btn.title = "Server daily limit reached";
                    return;
                }

                if (!DailyTracker.canGiftBatch()) {
                    btn.disabled = true;
                    btn.style.opacity = '0.4';
                    btn.title = `Daily soft limit (${this.state.config.softCap}) reached`;
                    return;
                }
            }

            btn.disabled = false;
            btn.style.opacity = '1';
            btn.title = "Start Gifting";
        },

        updateProgressBar(percentage, color = '#3498DB') {
            const panel = document.getElementById('mam-gift-panel');
            if (panel) {
                // Map the 0-100% queue progress to the 25%-85% visual space of the mouse SVG
                let visualProgress = percentage === 0 ? 0 : 25 + (percentage * 0.60);
                if (percentage >= 100) visualProgress = 100; // Ensure full cover at end

                panel.style.setProperty('--mam-progress', `${visualProgress}%`);
                panel.style.setProperty('--mam-fill-color', color);
            }
        }
    };

    const Logger = {
        history: [],
        max: 50,
        get el() {
            return document.querySelector('.mam-log-container');
        },
        log(msg) {
            const ts = new Date().toTimeString().split(' ')[0];
            this.history.push(`[${ts}] ${msg}`);
            if (this.history.length > this.max) this.history.shift();

            const container = this.el;
            if (container) {
                container.innerHTML = this.history.map(entry => `<div>${entry}</div>`).join('');
                container.scrollTop = container.scrollHeight;
            }
        }
    };

    const AuditLogger = {
        key: 'mam_audit_log',
        maxAge: 14 * 24 * 60 * 60 * 1000, // 14 Days
        add(msg) {
            const logs = this.get();
            logs.unshift({ t: Date.now(), m: msg });
            const validLogs = logs.filter(x => Date.now() - x.t <= this.maxAge).slice(0, 200);
            GM_setValue(this.key, JSON.stringify(validLogs));
            this.render();
        },
        get() {
            try { return JSON.parse(GM_getValue(this.key, '[]')); } catch(e) { return []; }
        },
        render() {
            const container = document.getElementById('mam-audit-log');
            if (!container) return;
            const logs = this.get();
            if (logs.length === 0) {
                container.innerHTML = '<div style="text-align:center; margin-top:20px;">No recent store activity.</div>';
                return;
            }

            let html = '';
            let lastDate = '';
            logs.forEach(l => {
                const d = new Date(l.t);
                const dStr = d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
                if (dStr !== lastDate) {
                    html += `<div class="mam-audit-day">[${dStr}]</div>`;
                    lastDate = dStr;
                }
                const tStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                html += `<div class="mam-audit-entry"><span class="mam-audit-time">${tStr}</span><span class="mam-audit-desc">${l.m}</span></div>`;
            });
            container.innerHTML = html;
        }
    };

    const PREFER_USERNAME_FOR_GIFT = true;

    function isNumericId(val) {
        return val !== null && val !== undefined && /^\d+$/.test(String(val).trim());
    }

    function parseProfileHref(href) {
        if (!href) return { uid: null, username: null, isSelf: false };
        const selfMatch = href.match(/\/(?:user|u)\/?(?:[?#].*)?$/);
        const match = href.match(/\/(?:user|u)\/([^/?#]+)/);
        if (!match) {
            return { uid: null, username: null, isSelf: Boolean(selfMatch) };
        }
        let slug = '';
        try {
            slug = decodeURIComponent(match[1]).trim();
        } catch (e) {
            slug = match[1].trim();
        }
        if (!slug) return { uid: null, username: null, isSelf: true };
        if (isNumericId(slug)) {
            return { uid: slug, username: null, isSelf: false };
        }
        return { uid: null, username: slug, isSelf: false };
    }

    function resolveGiftTarget(userId, username = null) {
        const cleanUid = (userId !== null && userId !== undefined) ? String(userId).trim() : '';
        const cleanName = (username !== null && username !== undefined) ? String(username).trim() : '';
        const hasValidName = cleanName && cleanName.toLowerCase() !== 'unknown' && cleanName.toLowerCase() !== 'user';
        const hasValidUid = isNumericId(cleanUid);

        if (PREFER_USERNAME_FOR_GIFT) {
            return hasValidName ? cleanName : (hasValidUid ? cleanUid : '');
        }
        return hasValidUid ? cleanUid : (hasValidName ? cleanName : '');
    }

    const Database = {
        key: 'mam_gift_history',
        uidMapKey: 'mam_uid_name_map',
        cache: null,
        uidMapCache: null,
        ttl: 15 * 24 * 60 * 60 * 1000, // 15 Days
        loadUidMap() {
            if (this.uidMapCache === null) {
                try {
                    this.uidMapCache = JSON.parse(GM_getValue(this.uidMapKey, '{}')) || {};
                } catch (e) {
                    this.uidMapCache = {};
                }
            }
            return this.uidMapCache;
        },
        saveUidMap() {
            if (this.uidMapCache !== null) {
                GM_setValue(this.uidMapKey, JSON.stringify(this.uidMapCache));
            }
        },
        registerUidMapping(pairs) {
            if (!Array.isArray(pairs) || pairs.length === 0) return;
            this.load();
            const map = this.loadUidMap();
            const now = Date.now();
            let mapChanged = false;
            let dbChanged = false;

            pairs.forEach(({ uid, name }) => {
                const cleanUid = (uid !== null && uid !== undefined) ? String(uid).trim() : '';
                const cleanName = (name !== null && name !== undefined) ? String(name).trim() : '';
                const normName = this.normalizeName(cleanName);
                if (!isNumericId(cleanUid) || !normName || normName === 'unknown' || normName === 'user') return;

                const existing = map[normName];
                if (!existing || existing.uid !== cleanUid) {
                    map[normName] = { uid: cleanUid, ts: now };
                    mapChanged = true;
                }

                // Backfill exact-cased username into legacy if UID is already recorded in uids
                if (Object.prototype.hasOwnProperty.call(this.cache.uids, cleanUid) && this.findCaseInsensitiveEntry(this.cache.legacy, cleanName) === null) {
                    this.cache.legacy[cleanName] = this.cache.uids[cleanUid];
                    dbChanged = true;
                }
            });

            if (mapChanged) this.saveUidMap();
            if (dbChanged) this.save();
        },
        resolveMappedUid(username) {
            const norm = this.normalizeName(username);
            if (!norm) return null;
            const map = this.loadUidMap();
            return map[norm]?.uid || null;
        },
        load() {
            if (this.cache === null) {
                const raw = GM_getValue(this.key);
                try {
                    let parsed = raw ? JSON.parse(raw) : {};
                    // Auto-migrate flat beta data to structured schema
                    if (!parsed.uids && !parsed.legacy && parsed.archived === undefined) {
                        parsed = { uids: { ...parsed }, legacy: {}, invalid: {}, optout: {}, archived: 0 };
                    }
                    this.cache = parsed;
                    // Ensure all keys exist
                    if (!this.cache.uids) this.cache.uids = {};
                    if (!this.cache.legacy) this.cache.legacy = {};
                    if (!this.cache.invalid) this.cache.invalid = {};
                    if (!this.cache.optout) this.cache.optout = {};
                    if (typeof this.cache.archived !== 'number') this.cache.archived = 0;
                } catch(e) {
                    this.cache = { uids: {}, legacy: {}, invalid: {}, optout: {}, archived: 0 };
                }
            }
            return this.cache;
        },
        save() {
            GM_setValue(this.key, JSON.stringify(this.cache));
            window.dispatchEvent(new CustomEvent('mam-db-updated'));
        },
        normalizeName(name) {
            return (typeof name === 'string') ? name.trim().toLowerCase() : '';
        },
        findCaseInsensitiveEntry(mapObj, targetName) {
            const norm = this.normalizeName(targetName);
            if (!norm || !mapObj) return null;
            if (Object.prototype.hasOwnProperty.call(mapObj, nameOrExactKey(mapObj, norm))) {
                return mapObj[nameOrExactKey(mapObj, norm)];
            }
            for (const [k, v] of Object.entries(mapObj)) {
                if (k.toLowerCase() === norm) return v;
            }
            return null;
        },
        deleteCaseInsensitiveKeys(mapObj, targetName) {
            const norm = this.normalizeName(targetName);
            if (!norm || !mapObj) return false;
            let removed = false;
            for (const k of Object.keys(mapObj)) {
                if (k.toLowerCase() === norm) {
                    delete mapObj[k];
                    removed = true;
                }
            }
            return removed;
        },
        add(userId, username = null) {
            this.load();
            const now = Date.now();
            const cleanUid = (userId !== null && userId !== undefined) ? String(userId).trim() : '';
            const cleanName = (username !== null && username !== undefined) ? String(username).trim() : '';
            const hasValidName = cleanName && cleanName.toLowerCase() !== 'unknown' && cleanName.toLowerCase() !== 'user';

            if (isNumericId(cleanUid)) {
                this.cache.uids[cleanUid] = now;
            }
            if (hasValidName) {
                this.deleteCaseInsensitiveKeys(this.cache.legacy, cleanName);
                this.cache.legacy[cleanName] = now;
            } else if (cleanUid && !isNumericId(cleanUid)) {
                this.deleteCaseInsensitiveKeys(this.cache.legacy, cleanUid);
                this.cache.legacy[cleanUid] = now;
            }
            this.save();
        },
        addInvalid(userId, username = null) {
            this.load();
            const now = Date.now();
            const cleanUid = (userId !== null && userId !== undefined) ? String(userId).trim() : '';
            const cleanName = (username !== null && username !== undefined) ? String(username).trim() : '';
            const hasValidName = cleanName && cleanName.toLowerCase() !== 'unknown' && cleanName.toLowerCase() !== 'user';

            if (isNumericId(cleanUid)) {
                this.cache.invalid[cleanUid] = now;
            }
            if (hasValidName) {
                this.deleteCaseInsensitiveKeys(this.cache.invalid, cleanName);
                this.cache.invalid[cleanName] = now;
            } else if (cleanUid && !isNumericId(cleanUid)) {
                this.deleteCaseInsensitiveKeys(this.cache.invalid, cleanUid);
                this.cache.invalid[cleanUid] = now;
            }
            this.save();
        },
        removeInvalid(userId, username = null) {
            this.load();
            let changed = false;
            const cleanUid = (userId !== null && userId !== undefined) ? String(userId).trim() : '';
            const cleanName = (username !== null && username !== undefined) ? String(username).trim() : '';

            if (cleanUid && Object.prototype.hasOwnProperty.call(this.cache.invalid, cleanUid)) {
                delete this.cache.invalid[cleanUid];
                changed = true;
            }
            if (cleanUid && this.deleteCaseInsensitiveKeys(this.cache.invalid, cleanUid)) {
                changed = true;
            }
            if (cleanName && this.deleteCaseInsensitiveKeys(this.cache.invalid, cleanName)) {
                changed = true;
            }
            if (changed) {
                this.save();
            }
        },
        addOptOut(userId, username = null) {
            this.load();
            const now = Date.now();
            const cleanUid = (userId !== null && userId !== undefined) ? String(userId).trim() : '';
            const cleanName = (username !== null && username !== undefined) ? String(username).trim() : '';
            const hasValidName = cleanName && cleanName.toLowerCase() !== 'unknown' && cleanName.toLowerCase() !== 'user';

            if (isNumericId(cleanUid)) {
                this.cache.optout[cleanUid] = now;
            }
            if (hasValidName) {
                this.deleteCaseInsensitiveKeys(this.cache.optout, cleanName);
                this.cache.optout[cleanName] = now;
            } else if (cleanUid && !isNumericId(cleanUid)) {
                this.deleteCaseInsensitiveKeys(this.cache.optout, cleanUid);
                this.cache.optout[cleanUid] = now;
            }
            this.save();
        },
        has(userId, username = null) {
            this.load();
            const cleanUid = (userId !== null && userId !== undefined) ? String(userId).trim() : '';
            const cleanName = (username !== null && username !== undefined) ? String(username).trim() : '';
            const mappedUid = this.resolveMappedUid(cleanName || (!isNumericId(cleanUid) ? cleanUid : ''));

            if (cleanUid && Object.prototype.hasOwnProperty.call(this.cache.uids, cleanUid)) return true;
            if (mappedUid && Object.prototype.hasOwnProperty.call(this.cache.uids, mappedUid)) return true;
            if (cleanUid && this.findCaseInsensitiveEntry(this.cache.legacy, cleanUid) !== null) return true;
            if (cleanName && this.findCaseInsensitiveEntry(this.cache.legacy, cleanName) !== null) return true;
            return false;
        },
        hasInvalid(userId, username = null) {
            this.load();
            const cleanUid = (userId !== null && userId !== undefined) ? String(userId).trim() : '';
            const cleanName = (username !== null && username !== undefined) ? String(username).trim() : '';
            const mappedUid = this.resolveMappedUid(cleanName || (!isNumericId(cleanUid) ? cleanUid : ''));

            if (cleanUid && Object.prototype.hasOwnProperty.call(this.cache.invalid, cleanUid)) return true;
            if (mappedUid && Object.prototype.hasOwnProperty.call(this.cache.invalid, mappedUid)) return true;
            if (cleanUid && this.findCaseInsensitiveEntry(this.cache.invalid, cleanUid) !== null) return true;
            if (cleanName && this.findCaseInsensitiveEntry(this.cache.invalid, cleanName) !== null) return true;
            return false;
        },
        hasOptOut(userId, username = null) {
            this.load();
            const cleanUid = (userId !== null && userId !== undefined) ? String(userId).trim() : '';
            const cleanName = (username !== null && username !== undefined) ? String(username).trim() : '';
            const mappedUid = this.resolveMappedUid(cleanName || (!isNumericId(cleanUid) ? cleanUid : ''));

            if (cleanUid && Object.prototype.hasOwnProperty.call(this.cache.optout, cleanUid)) return true;
            if (mappedUid && Object.prototype.hasOwnProperty.call(this.cache.optout, mappedUid)) return true;
            if (cleanUid && this.findCaseInsensitiveEntry(this.cache.optout, cleanUid) !== null) return true;
            if (cleanName && this.findCaseInsensitiveEntry(this.cache.optout, cleanName) !== null) return true;
            return false;
        },
        count() {
            this.load();
            return Object.keys(this.cache.uids).length + Object.keys(this.cache.legacy).length + this.cache.archived;
        },
        prune() {
            this.load();
            const now = Date.now();
            let changed = false;
            let prunedCount = 0;

            const checkPrune = (targetObj, countTowardsArchived = true) => {
                for (const [id, timestamp] of Object.entries(targetObj)) {
                    if (now - timestamp > this.ttl) {
                        delete targetObj[id];
                        if (countTowardsArchived) prunedCount++;
                        changed = true;
                    }
                }
            };

            checkPrune(this.cache.uids, true);
            checkPrune(this.cache.legacy, true);
            checkPrune(this.cache.invalid, false); // Don't count invalids towards lifetime gifts
            checkPrune(this.cache.optout, false);  // Don't count opt-outs towards lifetime gifts

            if (changed) {
                this.cache.archived += prunedCount;
                this.save();
            }

            const map = this.loadUidMap();
            let mapChanged = false;
            for (const [k, entry] of Object.entries(map)) {
                if (!entry || (now - entry.ts > this.ttl)) {
                    delete map[k];
                    mapChanged = true;
                }
            }
            if (mapChanged) this.saveUidMap();
        },
        exportData() {
            this.load();
            return JSON.stringify({ version: 'beta-v2', data: this.cache });
        },
        importData(rawString) {
            try {
                const parsed = JSON.parse(rawString);
                this.load();

                // Legacy GiftMAM format detection: {"db": {...}, "archived": 123}
                if (parsed && parsed.db) {
                    let migrationCount = 0;
                    for (const [key, val] of Object.entries(parsed.db)) {
                        this.cache.legacy[key] = typeof val === 'number' ? val : Date.now();
                        migrationCount++;
                    }
                    const parsedArchived = parseInt(parsed.archived, 10);
                    if (!isNaN(parsedArchived)) {
                        this.cache.archived += parsedArchived;
                    }
                    this.save();
                    return { success: true, count: migrationCount + (isNaN(parsedArchived) ? 0 : parsedArchived), type: 'Legacy' };
                }

                // Native beta format
                if (parsed && parsed.version && parsed.data) {
                    this.cache.uids = { ...this.cache.uids, ...parsed.data.uids };
                    this.cache.legacy = { ...this.cache.legacy, ...parsed.data.legacy };
                    this.cache.invalid = { ...this.cache.invalid, ...(parsed.data.invalid || {}) };
                    this.cache.optout = { ...this.cache.optout, ...(parsed.data.optout || {}) };
                    const parsedArchived = parseInt(parsed.data.archived, 10);
                    if (!isNaN(parsedArchived)) {
                        this.cache.archived += parsedArchived;
                    }
                    this.save();
                    return { success: true, count: this.count(), type: 'Native' };
                }

                throw new Error("Unrecognized payload structure.");
            } catch(err) {
                return { success: false, error: err.message };
            }
        }
    };

    function nameOrExactKey(mapObj, norm) {
        return Object.keys(mapObj).find(k => k.toLowerCase() === norm) || norm;
    }

    // Prune stale records on initialization
    Database.prune();

    const ThreadDB = {
        key: 'mam_57795_cache',
        get() { try { return JSON.parse(GM_getValue(this.key, '{}')); } catch(e) { return {}; } },
        save(data) { GM_setValue(this.key, JSON.stringify(data)); },
        markVerified(pid) { const d = this.get(); if (!d[pid]) d[pid] = {}; d[pid].v = 1; this.save(d); },
        markGifted(pid) { const d = this.get(); if (!d[pid]) d[pid] = {}; d[pid].g = 1; this.save(d); },
        markVerified1st(pid, tid, dlKey, snatched, isFree) { const d = this.get(); if (!d[pid]) d[pid] = {}; d[pid].v1 = 1; d[pid].tid = tid; d[pid].dk = dlKey; d[pid].sn = snatched ? 1 : 0; d[pid].fr = isFree ? 1 : 0; this.save(d); },
        markThanked(pid) { const d = this.get(); if (!d[pid]) d[pid] = {}; d[pid].t = 1; this.save(d); },
        isVerified(pid) { return !!this.get()[pid]?.v; },
        isGifted(pid) { return !!this.get()[pid]?.g; },
        isVerified1st(pid) { return !!this.get()[pid]?.v1; },
        isThanked(pid) { return !!this.get()[pid]?.t; },
        get1stData(pid) { return this.get()[pid] || {}; }
    };

    const DailyTracker = {
        getKey() { return 'mam_daily_gifts_tracker'; },
        get() {
            let data = { date: 0, totalCount: 0, batchCount: 0, capped: false };
            try {
                const raw = GM_getValue(this.getKey(), null);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    data = {
                        date: parsed.date || 0,
                        totalCount: parsed.totalCount !== undefined ? parsed.totalCount : (parsed.count || 0),
                        batchCount: parsed.batchCount || 0,
                        capped: !!parsed.capped
                    };
                }
            } catch(e) {}
            const d = new Date();
            d.setUTCHours(0, 0, 0, 0);
            const midnight = d.getTime();
            if (data.date !== midnight) {
                return { date: midnight, totalCount: 0, batchCount: 0, capped: false };
            }
            return data;
        },
        increment(isBatch = false) {
            const data = this.get();
            data.totalCount += 1;
            if (isBatch) data.batchCount += 1;
            GM_setValue(this.getKey(), JSON.stringify(data));
            this.updateUI();
            updateStatsCount();
        },
        setCapReached() {
            const data = this.get();
            data.capped = true;
            GM_setValue(this.getKey(), JSON.stringify(data));
            this.updateUI();
            updateStatsCount();
        },
        canGiftManual() {
            return !this.get().capped;
        },
        canGiftBatch() {
            if (this.get().capped) return false;
            const softCap = StateManager.state.config.softCap;
            if (softCap > 0 && this.get().batchCount >= softCap) return false;
            return true;
        },
        getRemainingBatch() {
            const softCap = StateManager.state.config.softCap;
            if (softCap <= 0) return Infinity;
            return Math.max(0, softCap - this.get().batchCount);
        },
        updateUI() {
            const el = document.getElementById('mam-ui-daily-gifts');
            if (el) {
                const data = this.get();
                const softCap = StateManager.state.config.softCap;
                if (softCap > 0) {
                    el.textContent = `Today: ${data.batchCount}/${softCap} (Soft Limit) | ${data.totalCount} (Total)${data.capped ? ' [Max]' : ''}`;
                    el.style.color = data.capped ? '#EF5350' : (data.batchCount >= softCap ? '#FFB74D' : 'var(--mam-text)');
                } else {
                    el.textContent = `Daily Gifts: ${data.totalCount}${data.capped ? ' (Max)' : ''}`;
                    el.style.color = data.capped ? '#EF5350' : 'var(--mam-text)';
                }
            }
            StateManager.setExecutionUI();
        }
    };

    const QueueManager = {
        users: [],

        getStorageKey() {
            return window.location.pathname === '/newUsers.php' ? 'mam_queue_full' : 'mam_queue_widget';
        },

        normalizeUserEntry(raw) {
            if (!raw) return null;
            const rawVal = (raw.id !== null && raw.id !== undefined) ? String(raw.id).trim() : '';
            const rawName = (raw.name !== null && raw.name !== undefined) ? String(raw.name).trim() : '';
            const parsedHref = parseProfileHref(raw.href || '');

            const uid = isNumericId(rawVal) ? rawVal : (parsedHref.uid || null);
            let name = rawName;
            if (!name || name.toLowerCase() === 'unknown') {
                name = parsedHref.username || (!isNumericId(rawVal) && rawVal ? rawVal : 'Unknown');
            }

            const key = (name && name.toLowerCase() !== 'unknown')
                ? name.toLowerCase()
                : (uid ? `uid:${uid}` : rawVal.toLowerCase());

            if (!key) return null;

            return {
                id: uid || (!isNumericId(rawVal) && rawVal ? rawVal : name),
                uid: uid,
                name: name,
                _key: key
            };
        },

        async loadAndMerge(newTargets, isRefresh = false) {
            const key = this.getStorageKey();
            const previousCount = this.users.length;

            const uniqueMap = new Map();
            // Map naturally maintains DOM insertion order, ensuring top-to-bottom processing
            newTargets.forEach(raw => {
                const u = this.normalizeUserEntry(raw);
                if (u && u._key) uniqueMap.set(u._key, u);
            });

            let uniqueUsers = Array.from(uniqueMap.values());

            // Sync any known UID <-> Username pairs into local map without server requests
            Database.registerUidMapping(uniqueUsers.filter(u => u.uid && u.name).map(u => ({ uid: u.uid, name: u.name })));

            // Filter out users already in the GiftMAM database, marked invalid, or opted out
            this.users = uniqueUsers.filter(u =>
                !Database.has(u.uid || u.id, u.name) &&
                !Database.hasInvalid(u.uid || u.id, u.name) &&
                !Database.hasOptOut(u.uid || u.id, u.name)
            );

            // Overwrite cache entirely with the live DOM state, dropping stale/missed users
            GM_setValue(key, JSON.stringify(this.users));
            updateStatsCount();

            if (isRefresh) {
                const added = this.users.length - previousCount;
                if (added <= 0) {
                    Logger.log("No new mice found.");
                } else if (added === 1) {
                    Logger.log("1 new mouse found.");
                } else {
                    Logger.log(`${added} new mice found.`);
                }
            }
        },

        async initQueue() {
            const path = window.location.pathname;
            let foundUsers = [];

            if (path === '/newUsers.php') {
                const links = document.querySelectorAll('.blockBodyCon.left a[href*="/user/"], .blockBodyCon.left a[href*="/u/"]');
                foundUsers = Array.from(links).map(link => {
                    const label = link.closest('label');
                    const input = label
                        ? label.querySelector('input[name="sendGiftTo[]"]')
                        : link.parentElement?.querySelector('input[name="sendGiftTo[]"]');
                    const href = link.getAttribute('href') || '';
                    return {
                        id: input ? input.value : href,
                        href: href,
                        name: link.innerText.trim().split(' ')[0] || 'Unknown'
                    };
                }).filter(u => u.id || u.name);
            } else if (path === '/' || path === '/index.php') {
                const links = document.querySelectorAll('#newestMembers a[href*="/user/"], #newestMembers a[href*="/u/"]');
                foundUsers = Array.from(links).map(a => {
                    const href = a.getAttribute('href');
                    return {
                        id: href,
                        href: href,
                        name: a.innerText.trim().split(' ')[0]
                    };
                }).filter(u => u.href || u.name).reverse();
            } else {
                // On secondary pages, hydrate the widget queue from memory so the UI isn't blank
                const cached = GM_getValue('mam_queue_widget');
                if (cached) {
                    try {
                        this.users = JSON.parse(cached)
                            .map(u => this.normalizeUserEntry(u))
                            .filter(u => u && !Database.has(u.uid || u.id, u.name) && !Database.hasInvalid(u.uid || u.id, u.name) && !Database.hasOptOut(u.uid || u.id, u.name));
                        updateStatsCount();
                    } catch(e) {}
                }
                return;
            }

            this.markGiftedUI();
            await this.loadAndMerge(foundUsers);
        },

        initObserver() {
            const observer = new MutationObserver((mutations) => {
                // Only trigger the paint sweep if new elements were actively injected by the site
                if (mutations.some(m => m.addedNodes.length > 0)) {
                    this.markGiftedUI();
                    // On index page, the newest members list is loaded via AJAX shortly after page load.
                    if (window.location.pathname === '/' || window.location.pathname === '/index.php') {
                        this.initQueue();
                    }
                }
            });

            const indexTarget = document.getElementById('newestMembers');
            const newUsersTarget = document.querySelector('.blockBodyCon.left');

            if (indexTarget) observer.observe(indexTarget, { childList: true, subtree: true });

            // Limit secondary observation to the specific page to prevent crossover
            if (window.location.pathname === '/newUsers.php' && newUsersTarget) {
                observer.observe(newUsersTarget, { childList: true, subtree: true });
            }
        },
        markGiftedUI() {
            const links = document.querySelectorAll('.blockBodyCon.left a[href*="/user/"], .blockBodyCon.left a[href*="/u/"], #newestMembers a[href*="/user/"], #newestMembers a[href*="/u/"]');
            const discoveredPairs = [];
            links.forEach(link => {
                const parsed = parseProfileHref(link.getAttribute('href'));
                const label = link.closest('label');
                const checkbox = label
                    ? label.querySelector('input[name="sendGiftTo[]"]')
                    : link.parentElement?.querySelector('input[name="sendGiftTo[]"]');
                const cbVal = checkbox ? checkbox.value.trim() : '';
                const uid = parsed.uid || (isNumericId(cbVal) ? cbVal : null);
                const name = link.innerText.trim().split(' ')[0] || parsed.username || (!isNumericId(cbVal) ? cbVal : '') || '';
                if (uid && name) discoveredPairs.push({ uid, name });
            });
            if (discoveredPairs.length > 0) {
                Database.registerUidMapping(discoveredPairs);
            }

            links.forEach(link => {
                const parsed = parseProfileHref(link.getAttribute('href'));
                const label = link.closest('label');
                const checkbox = label
                    ? label.querySelector('input[name="sendGiftTo[]"]')
                    : link.parentElement?.querySelector('input[name="sendGiftTo[]"]');
                const cbVal = checkbox ? checkbox.value.trim() : '';
                const uid = parsed.uid || (isNumericId(cbVal) ? cbVal : null);
                const name = link.innerText.trim().split(' ')[0] || parsed.username || (!isNumericId(cbVal) ? cbVal : '') || '';
                const lookupId = uid || parsed.username || cbVal || '';
                if (lookupId || name) {
                    if (Database.has(lookupId, name)) {
                        link.classList.add('mam-gifted-user');
                        link.classList.remove('mam-invalid-user', 'mam-optout-user');
                    } else if (Database.hasOptOut(lookupId, name)) {
                        link.classList.add('mam-optout-user');
                        link.classList.remove('mam-gifted-user', 'mam-invalid-user');
                    } else if (Database.hasInvalid(lookupId, name)) {
                        link.classList.add('mam-invalid-user');
                        link.classList.remove('mam-gifted-user', 'mam-optout-user');
                    }
                }
            });
        },
        async refresh() {
            const path = window.location.pathname;

            if (path === '/newUsers.php') {
                try {
                    const response = await fetch('/newUsers.php');
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);

                    const htmlText = await response.text();
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(htmlText, 'text/html');

                    const userLinks = doc.querySelectorAll('.blockBodyCon.left a[href*="/user/"], .blockBodyCon.left a[href*="/u/"]');
                    let foundUsers = Array.from(userLinks).map(link => {
                        const label = link.closest('label');
                        const input = label
                            ? label.querySelector('input[name="sendGiftTo[]"]')
                            : link.parentElement?.querySelector('input[name="sendGiftTo[]"]');
                        const href = link.getAttribute('href') || '';
                        return {
                            id: input ? input.value : href,
                            href: href,
                            name: link.innerText.trim().split(' ')[0] || 'Unknown'
                        };
                    }).filter(u => u.id || u.name);

                    const siteContainer = document.querySelector('.blockBodyCon.left');
                    const newContainer = doc.querySelector('.blockBodyCon.left');
                    if (siteContainer && newContainer) {
                        siteContainer.innerHTML = newContainer.innerHTML;
                    }

                    this.markGiftedUI();
                    await this.loadAndMerge(foundUsers, true);
                } catch (error) {
                    Logger.log(`Scrape Error: ${error.message}`);
                }
            } else {
                // Default to API fetch for Index and any other page
                try {
                    const response = await fetch('/json/newestMembers.php');
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);

                    const htmlText = await response.text();
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(htmlText, 'text/html');
                    const links = doc.querySelectorAll('a');

                    let foundUsers = Array.from(links).map(a => {
                        const href = a.getAttribute('href');
                        return {
                            id: href,
                            href: href,
                            name: a.innerText.trim()
                        };
                    }).filter(u => u.href || u.name).reverse();

                    const siteContainer = document.getElementById('newestMembers');
                    if (siteContainer) {
                        siteContainer.innerHTML = htmlText;
                    }

                    this.markGiftedUI();
                    await this.loadAndMerge(foundUsers, true);
                } catch (error) {
                    Logger.log(`API Error: ${error.message}`);
                }
            }

            if (StateManager.state.config.buyAmount !== 'Off' && StateManager.state.currentBP !== null && StateManager.state.currentBP >= StateManager.state.config.buyWhen) {
                Engine.checkUploadPurchase('organic');
            }
        }
    };

    const Engine = {
        lastApiCall: 0,
        lastHeartbeat: 0,
        heartbeatTimer: null,
        STORE_AUTOMATIONS_ENABLED: false,

        // Universal Rate Limiter: Ensures minGapMs passes between any API calls
        async enforceRateLimit(minGapMs = 15000, context = 'background') {
            const now = Date.now();
            const elapsed = now - this.lastApiCall;
            if (elapsed < minGapMs && this.lastApiCall !== 0) {
                const waitTime = minGapMs - elapsed;
                const targetTime = Date.now() + waitTime;
                while (Date.now() < targetTime) {
                    if (context === 'batch' && !StateManager.state.isRunning) return false;
                    await Thread.sleep(250);
                }
            }
            this.lastApiCall = Date.now();
            return true;
        },

        async apiFetch(url, options = {}) {
            await this.enforceRateLimit(15000);
            return fetch(url, options);
        },

        async checkUploadPurchase(context = 'organic') {
            const buyAmount = StateManager.state.config.buyAmount;
            const buyWhen = StateManager.state.config.buyWhen;
            const currentBP = StateManager.state.currentBP || 0;

            if (buyAmount === 'Off' || currentBP < buyWhen) return;

            const attemptPurchaseLock = async () => {
                const lockId = Math.random().toString();
                GM_setValue('mam_purchase_mutex', lockId);
                await new Promise(r => setTimeout(r, 50 + Math.random() * 100));
                if (GM_getValue('mam_purchase_mutex') !== lockId) return false;
                const lastBuy = parseInt(GM_getValue('mam_last_buy_time', '0'), 10);
                if (Date.now() - lastBuy < 30000) return false;
                GM_setValue('mam_last_buy_time', Date.now().toString());
                return true;
            };

            const parsedAmount = buyAmount === 'Max' ? 'Max Affordable ' : parseInt(buyAmount, 10);
            const logLabel = buyAmount === 'Max' ? 'Max' : `${parsedAmount}GB`;

            const gap = context === 'batch' ? 15000 : 2000;
            const passed = await this.enforceRateLimit(gap, context);
            if (!passed) return;
            if (context === 'batch' && !StateManager.state.isRunning) return;

            if (await attemptPurchaseLock()) {
                Logger.log(`Buying ${logLabel} upload...`);
                try {
                    const res = await fetch(`/json/bonusBuy.php?spendtype=upload&amount=${encodeURIComponent(parsedAmount)}`, {
                        headers: {
                            'Accept': 'application/json, text/javascript, */*; q=0.01',
                            'X-Requested-With': 'XMLHttpRequest'
                        }
                    });
                    this.lastApiCall = Date.now();

                    if (res.ok) {
                        const uData = await res.json();
                        if (uData.success) {
                            Logger.log(`${logIcon('buy')} (${logLabel}) bought.`);
                            AuditLogger.add(`${logLabel} bought.`);
                            if (uData.seedbonus !== undefined) {
                                StateManager.updateBP(parseInt(uData.seedbonus, 10));
                            }
                        } else {
                            Logger.log(`Upload buy failed: ${uData.error}`);
                        }
                    }
                } catch (err) {
                    Logger.log(`Upload purchase network error: ${err.message}`);
                }
            }
        },

        resetUI(clearProgress = true, color = '#3498DB') {
            StateManager.state.isRunning = false;
            StateManager.state.isLeader = false;
            StateManager.state.leaderTabId = null;
            if (clearProgress) {
                StateManager.state.progress = 0;
                StateManager.updateProgressBar(0, color);
            } else {
                StateManager.updateProgressBar(StateManager.state.progress, color);
            }
            const btn = document.getElementById('btn-run');
            if (btn) {
                btn.classList.remove('stopping');
            }
            StateManager.releaseExecutionLock();
            WakeLock.release();
            StateManager.broadcast('LEADER_RELEASE', { clearProgress, progress: StateManager.state.progress, color });
            StateManager.setExecutionUI();
        },

        stop() {
            if (!StateManager.state.isRunning) return;
            StateManager.state.isRunning = false;
            Logger.log(`Stopping...`);
        },

        async heartbeatLoop() {
            if (!this.STORE_AUTOMATIONS_ENABLED) return;
            this.heartbeatActive = true;
            while (this.heartbeatActive) {
                await Thread.sleep(5000);
            }
        },

        initHeartbeat() {
            if (!this.STORE_AUTOMATIONS_ENABLED) return;
        },

        async triggerHeartbeat() {
            if (!this.STORE_AUTOMATIONS_ENABLED) return;
        },

        async start() {
            if (StateManager.state.isRunning) return;

            if (!DailyTracker.canGiftManual()) {
                Logger.log(`${logIcon('stop', 13)} Server daily limit reached.`);
                StateManager.setExecutionUI();
                return;
            }

            if (!DailyTracker.canGiftBatch()) {
                Logger.log(`${logIcon('stop', 13)} Daily soft limit (${StateManager.state.config.softCap}) reached.`);
                StateManager.setExecutionUI();
                return;
            }

            const hasLock = await StateManager.acquireExecutionLock();
            if (!hasLock) {
                Logger.log("Blocked: Another tab is actively gifting.");
                return;
            }

            const limitVal = document.getElementById('mam-limit-select').value;
            let maxGifts = limitVal === 'ALL' ? QueueManager.users.length : parseInt(limitVal, 10);
            if (isNaN(maxGifts)) maxGifts = QueueManager.users.length;

            const remainingBatch = DailyTracker.getRemainingBatch();
            if (remainingBatch < maxGifts) {
                maxGifts = remainingBatch;
            }

            const targets = QueueManager.users.slice(0, maxGifts);
            if (targets.length === 0) {
                Logger.log("No targets in queue. Refresh first.");
                StateManager.releaseExecutionLock();
                StateManager.setExecutionUI();
                return;
            }

            const btn = document.getElementById('btn-run');
            if (btn) {
                btn.classList.add('stopping');
                btn.innerHTML = `<img src="${icons.gift}" style="width: 16px; height: 16px; vertical-align: middle;">`;
            }

            StateManager.state.isRunning = true;
            StateManager.state.isLeader = true;
            StateManager.state.progress = 0;
            StateManager.updateProgressBar(0, '#3498DB'); // Immediately flushes any old completed state upon restart
            StateManager.broadcast('LEADER_CLAIM', { running: true });
            WakeLock.acquire();

            // Ensure no duplicate targets exist in the active queue array before running
            const uniqueTargets = Array.from(new Map(targets.map(u => {
                const norm = QueueManager.normalizeUserEntry(u);
                return [norm ? norm._key : u.id, norm || u];
            })).values());
            const safeTargets = uniqueTargets.filter(u =>
                !Database.has(u.uid || u.id, u.name) &&
                !Database.hasInvalid(u.uid || u.id, u.name) &&
                !Database.hasOptOut(u.uid || u.id, u.name)
            );

            if (safeTargets.length === 0) {
                Logger.log("All targets already gifted. Aborting.");
                this.resetUI();
                return;
            }

            if (window.location.pathname === '/newUsers.php') {
                if (limitVal === 'ALL') {
                    Logger.log(`Gifting ALL (${safeTargets.length}) Mice`);
                } else {
                    const noun = safeTargets.length === 1 ? 'mouse' : 'mice';
                    Logger.log(`Gifting ${safeTargets.length} ${noun}`);
                }
            } else {
                const noun = safeTargets.length === 1 ? 'Mouse' : 'Mice';
                Logger.log(`Gifting Newest ${noun} (${safeTargets.length})`);
            }

            const minReserve = StateManager.state.config.minReserve;
            let abortReason = null;

            for (let i = 0; i < safeTargets.length; i++) {
                if (!StateManager.state.isRunning) {
                    abortReason = "stopped";
                    break;
                }

                if (StateManager.state.currentBP !== null && StateManager.state.currentBP < minReserve) {
                    abortReason = `${logIcon('stop')} BP below minimum (${minReserve}).`;
                    break;
                }

                const user = safeTargets[i];

                try {
                    // Pre-emptively await the rate limit (15 seconds) with interruptibility
                    const limitPassed = await this.enforceRateLimit(15000, 'batch');
                    if (!limitPassed || !StateManager.state.isRunning) {
                        abortReason = "stopped";
                        break;
                    }

                    let giftAmount = StateManager.state.config.giftAmount;
                    if (giftAmount === 'Max') giftAmount = '1000'; // Default max fallback for direct calls

                    const giftTarget = resolveGiftTarget(user.uid || user.id, user.name);
                    const url = `/json/bonusBuy.php?spendtype=gift&amount=${giftAmount}&giftTo=${encodeURIComponent(giftTarget)}`;

                    const res = await fetch(url, {
                        headers: { 'Accept': 'application/json, text/javascript, */*; q=0.01' }
                    });

                    // Failsafe: if Stop is clicked mid-fetch, break instantly before processing.
                    if (!StateManager.state.isRunning) {
                        abortReason = "stopped";
                        break;
                    }

                    this.lastApiCall = Date.now();

                    if (!res.ok) throw new Error(`HTTP ${res.status}`);

                    const data = await res.json();

                    if (!data.success) {
                        const errStr = (data.error || "").toLowerCase();
                        if (errStr.includes("rate limit")) {
                            Logger.log(`${logIcon('load')} Pausing 15 seconds...`);
                            const target = Date.now() + 15000;
                            while (Date.now() < target) {
                                if (!StateManager.state.isRunning) {
                                    abortReason = "stopped";
                                    break;
                                }
                                await Thread.sleep(250);
                            }
                            if (abortReason === "stopped") break;
                            throw new Error(data.error);
                        } else if (errStr.includes("insufficient points")) {
                            abortReason = `${logIcon('stop')} Insufficient BP. Stopping.`;
                            break;
                        } else if (errStr.includes("100 gifts today") || errStr.includes("max gifts today") || errStr.includes("resume tomorrow") || errStr.includes("token")) {
                            DailyTracker.setCapReached();
                            abortReason = `${logIcon('stop', 13)} Server daily limit reached.`;
                            break;
                        } else if (errStr.includes("not currently accepting points")) {
                            // Mark as Opted Out (strikethrough + distinct muted slate color; not reset on profile visit)
                            Logger.log(`${logIcon('error', 13)} ${user.name}: Not accepting gifts`);
                            Database.addOptOut(user.uid || user.id, user.name);
                            QueueManager.markGiftedUI();
                            QueueManager.users = QueueManager.users.filter(u => (u._key || u.name.toLowerCase()) !== (user._key || user.name.toLowerCase()));
                            updateStatsCount();

                            const pct = Math.round(((i + 1) / safeTargets.length) * 100);
                            StateManager.state.progress = pct;
                            StateManager.updateProgressBar(pct);
                            continue;
                        } else if (errStr.includes("invalid") || errStr.includes("disabled") || errStr.includes("not found") || errStr.includes("does not exist")) {
                            // Mark as Invalid
                            Logger.log(`${logIcon('error', 13)} ${user.name}: Invalid/Disabled`);
                            Database.addInvalid(user.uid || user.id, user.name);
                            QueueManager.markGiftedUI();
                            QueueManager.users = QueueManager.users.filter(u => (u._key || u.name.toLowerCase()) !== (user._key || user.name.toLowerCase()));
                            updateStatsCount();

                            const pct = Math.round(((i + 1) / safeTargets.length) * 100);
                            StateManager.state.progress = pct;
                            StateManager.updateProgressBar(pct);
                            continue;
                        } else if (errStr.includes("daily cap")) {
                            // Quiet Adoption (Skip)
                            Logger.log(`${logIcon('error', 13)} ${user.name}: ${data.error} (Adopted)`);
                            Database.add(user.uid || user.id, user.name);
                            QueueManager.markGiftedUI();
                            QueueManager.users = QueueManager.users.filter(u => (u._key || u.name.toLowerCase()) !== (user._key || user.name.toLowerCase()));
                            updateStatsCount();

                            const pct = Math.round(((i + 1) / safeTargets.length) * 100);
                            StateManager.state.progress = pct;
                            StateManager.updateProgressBar(pct);
                            continue;
                        }
                        throw new Error(data.error || "Unknown error");
                    }

                    // Success handling
                    Logger.log(`${logIcon('check', 13)} ${user.name} (${giftAmount})`);
                    DailyTracker.increment(true);

                    if (data.seedbonus !== undefined) {
                        StateManager.updateBP(parseInt(data.seedbonus, 10));
                    } else if (StateManager.state.currentBP !== null) {
                        const amt = parseInt(giftAmount, 10) || 100;
                        StateManager.updateBP(StateManager.state.currentBP - amt);
                    }

                    Database.add(user.uid || user.id, user.name);
                    QueueManager.markGiftedUI();
                    QueueManager.users = QueueManager.users.filter(u => (u._key || u.name.toLowerCase()) !== (user._key || user.name.toLowerCase()));
                    updateStatsCount();

                    const pct = Math.round(((i + 1) / safeTargets.length) * 100);
                    StateManager.state.progress = pct;
                    StateManager.updateProgressBar(pct);
                    StateManager.broadcast('PROGRESS_SYNC', { progress: pct, bp: StateManager.state.currentBP });

                    // Weave in Store Queue mid-batch to prevent hitting the cap
                    const buyAmount = StateManager.state.config.buyAmount;
                    const buyWhen = StateManager.state.config.buyWhen;
                    const lastBuy = parseInt(GM_getValue('mam_last_buy_time', '0'), 10);

                    if (buyAmount !== 'Off' && StateManager.state.currentBP >= buyWhen && (Date.now() - lastBuy >= 30000)) {
                        await this.checkUploadPurchase('batch');
                        if (!StateManager.state.isRunning) {
                            abortReason = "stopped";
                            break;
                        }
                    }

                } catch (e) {
                    Logger.log(`${logIcon('error', 13)} ${user.name}: ${e.message}`);
                }
            }

            let finalColor = '#3498DB';
            let shouldClear = true;

            if (abortReason && abortReason !== "stopped") {
                Logger.log(abortReason);
                if (abortReason.includes("daily limit")) {
                    finalColor = '#E74C3C'; // Red
                    StateManager.state.progress = 100; // Snap to 100% fill to mimic completion
                    shouldClear = false; // Hold the progress bar
                }
            } else if (abortReason === "stopped") {
                Logger.log(`${logIcon('stop')} Stopped.`);
                shouldClear = true;
            } else {
                Logger.log(`${logIcon('gift')} Gifting complete.`);
                shouldClear = false;
            }

            this.resetUI(shouldClear, finalColor);

            if (StateManager.state.config.buyAmount !== 'Off' && StateManager.state.currentBP >= StateManager.state.config.buyWhen) {
                this.checkUploadPurchase('organic');
            }
        }
    };

    const PageTweaks = {
        styleEl: null,
        supportStyleEl: null,
        tooltipBound: false,

        init() {
            this.applyCompactLayout(StateManager.state.config.compactLayout);
            this.applyHideNews(StateManager.state.config.hideNews);
            this.applyPosition(StateManager.state.config.uiPosition);
            this.applyAutoMinimize(StateManager.state.config.autoMinimize);
            this.applyAutoHide(StateManager.state.config.autoHide);
            this.applySupportLinks(StateManager.state.config.supportLinks);

            window.addEventListener('mam-config-updated', (e) => {
                if (e.detail.key === 'compactLayout') this.applyCompactLayout(e.detail.value);
                if (e.detail.key === 'hideNews') this.applyHideNews(e.detail.value);
                if (e.detail.key === 'uiPosition') this.applyPosition(e.detail.value);
                if (e.detail.key === 'autoHide') this.applyAutoHide(e.detail.value);
                if (e.detail.key === 'supportLinks') this.applySupportLinks(e.detail.value);
            });
        },

        applyAutoHide(configArr = []) {
            const path = window.location.pathname;
            const isIndex = path === '/' || path === '/index.php';
            const isNew = path === '/newUsers.php';
            const isOther = !isIndex && !isNew;

            const panel = document.getElementById('mam-gift-panel');
            if (!panel) return;

            if ((isIndex && configArr.includes('Index')) || (isOther && configArr.includes('Other'))) {
                panel.style.setProperty('display', 'none', 'important');
            } else {
                panel.style.removeProperty('display');
            }
        },

        applySupportLinks(isEnabled) {
            if (!this.supportStyleEl) {
                this.supportStyleEl = document.createElement('style');
                document.head.appendChild(this.supportStyleEl);
            }

            const donLink = document.querySelector('.mmDonBox > a');

            if (!isEnabled) {
                this.supportStyleEl.textContent = '';
                if (donLink) {
                    donLink.style.backgroundColor = '#700';
                    donLink.style.fontWeight = 'bold';
                }
                return;
            }

            if (donLink) {
                // Stripping the inline style allows the native theme CSS to apply the standard dark menu background
                donLink.style.backgroundColor = '';
                donLink.style.fontWeight = '';
            }

            this.supportStyleEl.textContent = `
                .sbDonCrypto img { display: none !important; }
                .sbDonCrypto a::after { content: "Get A Seedbox"; }
                .sbDonCrypto a { padding: 0 10px !important; display: block !important; }
            `;
        },

        applyAutoMinimize(configArr = []) {
            const path = window.location.pathname;
            const isIndex = path === '/' || path === '/index.php';
            const isNew = path === '/newUsers.php';
            const isOther = !isIndex && !isNew;

            const panel = document.getElementById('mam-gift-panel');
            if (!panel) return;

            if ((isIndex && configArr.includes('Index')) ||
                (isNew && configArr.includes('New')) ||
                (isOther && configArr.includes('Other'))) {
                panel.classList.add('minimized');
            }
        },

        applyPosition(mode) {
            const panel = document.getElementById('mam-gift-panel');
            if (!panel) return;
            panel.classList.remove('pos-top-left', 'pos-top-right', 'pos-bottom-left', 'pos-bottom-right');
            panel.classList.add(`pos-${mode}`);
        },

        applyCompactLayout(isActive) {
            if (isActive) {
                if (!this.styleEl) {
                    this.styleEl = document.createElement('style');
                    this.styleEl.textContent = `
                        #fp_lt table thead, table:has(td.tabletitle) thead { display: none !important; }
                        #fpNM h3, #newestMembers h3 { display: none !important; }
                        #newestMembers { margin-top: 2px !important; }
                        #newestMembers a {
                            display: inline-block; max-width: 100%; overflow: hidden;
                            text-overflow: ellipsis; white-space: nowrap; vertical-align: bottom;
                        }
                        #fp_lt table td { padding: 4px 6px !important; }
                        #fp_lt .torRowDesc, #fp_lt .torRowMediaInfo { display: none !important; }
                        #fp_lt { overflow: hidden !important; padding-bottom: 5px !important; }
                    `;
                    document.head.appendChild(this.styleEl);
                }
                const nmContainer = document.getElementById('newestMembers');
                if (nmContainer && !this.tooltipBound) {
                    this.tooltipBound = true;
                    nmContainer.addEventListener('mouseover', (e) => {
                        const link = e.target.closest('a');
                        if (!link) return;
                        if (link.scrollWidth > link.clientWidth) link.title = link.textContent.trim();
                        else link.removeAttribute('title');
                    });
                }
            } else if (this.styleEl) {
                this.styleEl.remove();
                this.styleEl = null;
            }
        },

        applyHideNews(isEnabled) {
            if (window.location.pathname !== '/' && window.location.pathname !== '/index.php') return;

            const fpTime = document.querySelector('.fpTime');
            const newsItems = document.querySelectorAll('.mainPageNews, .mainPageNewsSub');
            const newsHeader = document.querySelector('.mainPageNewsHead');

            // Reset visibility to baseline
            if (fpTime) fpTime.style.display = '';
            if (newsHeader) newsHeader.style.display = '';
            newsItems.forEach(item => item.style.display = '');

            if (!isEnabled) return;

            if (fpTime) fpTime.style.display = 'none';

            const dismissedNewsKey = 'mam_dismissed_news';
                let dismissedNews = [];
                try { dismissedNews = JSON.parse(GM_getValue(dismissedNewsKey, '[]')); } catch (e) {}

                let visibleCount = 0;

                newsItems.forEach(item => {
                    const itemHash = item.textContent.replace(/Click to dismiss this news/g, '').trim();

                    if (dismissedNews.includes(itemHash)) {
                        item.style.display = 'none';
                    } else {
                        visibleCount++;

                        if (!item.querySelector('.mam-news-date-dismiss') && item.innerHTML.match(/^\[\d{4}-\d{2}-\d{2}\]/)) {
                            item.innerHTML = item.innerHTML.replace(/^(\[\d{4}-\d{2}-\d{2}\])/, '<span class="mam-news-date-dismiss" title="Click to dismiss this news" style="cursor: pointer; transition: color 0.2s;">$1</span>');
                        }

                        const dateSpan = item.querySelector('.mam-news-date-dismiss');
                        if (dateSpan) {
                            dateSpan.onmouseover = () => dateSpan.style.color = '#ff4444';
                            dateSpan.onmouseout = () => dateSpan.style.color = '';
                            dateSpan.onclick = (e) => {
                                e.preventDefault();
                                dismissedNews.push(itemHash);
                                GM_setValue(dismissedNewsKey, JSON.stringify(dismissedNews));
                                item.style.display = 'none';
                                visibleCount--;
                                if (visibleCount <= 0 && newsHeader) newsHeader.style.display = 'none';
                            };
                        }
                    }
                });

                if (visibleCount <= 0 && newsHeader) newsHeader.style.display = 'none';
        }
    };

    const LottoResultsManager = {
        init() {
            if (!window.location.pathname.startsWith('/lotto/winners.php')) return;

            const mainBody = document.getElementById('mainBody');
            if (!mainBody) return;

            const header = mainBody.querySelector('h1');
            if (!header) return;

            const myUsername = StateManager.myUsername;
            const myUid = StateManager.myUid;

            if (!myUsername && !myUid) return;

            // 2. Scan winners by tier
            let wonTier = null;
            let wonReward = null;
            let currentTier = null;
            let currentReward = null;

            for (const child of mainBody.children) {
                if (child.tagName === 'H3') {
                    currentTier = child.textContent.trim(); // "FIRST PLACE", "SECOND PLACE", "THIRD PLACE"
                } else if (child.tagName === 'SPAN' && child.style.color === 'green') {
                    currentReward = child.textContent.trim(); // "100GB", "50GB", "30GB"
                } else if (child.tagName === 'A' && /^\/(?:user|u)\//.test(child.getAttribute('href') || '')) {
                    const parsedHref = parseProfileHref(child.getAttribute('href'));
                    const hrefSlug = parsedHref.uid || parsedHref.username || '';
                    const winnerName = child.textContent.trim();

                    const isMatch = (myUid && hrefSlug === myUid) ||
                                    (myUsername && (winnerName.toLowerCase() === myUsername.toLowerCase() || hrefSlug.toLowerCase() === myUsername.toLowerCase()));

                    if (isMatch) {
                        wonTier = currentTier;
                        wonReward = currentReward;
                        break;
                    }
                }
            }

            // 3. Format Place Name (e.g. "FIRST PLACE" -> "1st place")
            const formatPlace = (tierStr) => {
                if (!tierStr) return 'a winning place';
                const lower = tierStr.toLowerCase();
                if (lower.includes('first')) return '1st place';
                if (lower.includes('second')) return '2nd place';
                if (lower.includes('third')) return '3rd place';
                return tierStr;
            };

            // 4. Construct Notification Banner
            const banner = document.createElement('div');
            banner.id = 'mam-lotto-status-banner';
            banner.style.cssText = 'margin: 14px 0 22px 0; font-size: x-large; line-height: 1.4; color: #aaa;';

            const displayName = myUsername || 'Mouse';

            if (wonTier) {
                banner.innerHTML = `Congratulations, <span style="color: #00B853;">${displayName}</span>! You came in <span style="color: #00B853;">${formatPlace(wonTier)}</span> (${wonReward || 'Jackpot'}).`;
            } else {
                banner.innerHTML = `Sorry, <span style="color: #D32F2F;">${displayName}</span>. You did not win.`;
            }

            // 5. Insert directly after the <h1> header and strip MAM's redundant leading <br>
            header.insertAdjacentElement('afterend', banner);

            const statsSpan = banner.nextElementSibling;
            if (statsSpan && statsSpan.tagName === 'SPAN') {
                const leadingBr = statsSpan.querySelector('br');
                if (leadingBr) leadingBr.remove();
            }
        }
    };

    const DailiesManager = {
        init() {
            this.checkPageStates();
            this.updateUI();

            // Re-evaluate visibility once a minute to catch midnight rollovers dynamically
            setInterval(() => this.updateUI(), 60000);

            // Listen for configuration toggles
            window.addEventListener('mam-config-updated', (e) => {
                if (e.detail.key === 'storeAutomations') {
                    this.updateUI();
                    if (Engine.STORE_AUTOMATIONS_ENABLED && e.detail.value.includes('VIP')) {
                        Engine.triggerHeartbeat();
                    }
                }
            });

            // Bind alert interactions
            const vBtn = document.getElementById('btn-vault-alert');
            const lBtn = document.getElementById('btn-lotto-alert');
            const vipBtn = document.getElementById('btn-vip-alert');

            // Wire Crown anchor dynamically to own profile URL
            const myInfoLink = document.querySelector('li.myInfo a[href*="/user/"], li.myInfo a[href*="/u/"]');
            const myProfileUrl = myInfoLink ? myInfoLink.getAttribute('href') : '/u/';
            if (vipBtn) vipBtn.href = myProfileUrl;

            if (vBtn) vBtn.addEventListener('click', () => {
                GM_setValue('mam_vault_next_reset', (Date.now() + 300000).toString());
                this.updateUI();
                StateManager.broadcast('DAILIES_UPDATE');
            });
            if (lBtn) lBtn.addEventListener('click', () => {
                GM_setValue('mam_lotto_next_check', (Date.now() + 300000).toString());
                this.updateUI();
                StateManager.broadcast('DAILIES_UPDATE');
            });
            if (vipBtn) vipBtn.addEventListener('click', () => {
                // Arm the renewal flag for the profile page to consume
                GM_setValue('mam_auto_renew_vip', '1');

                // Advance the next recurring alert by 7 days
                const nextAlert = Date.now() + (7 * 24 * 60 * 60 * 1000);
                GM_setValue('mam_vip_next_alert', nextAlert.toString());
                this.updateUI();
                StateManager.broadcast('DAILIES_UPDATE');
            });
        },
        getMidnightUTC() {
            const d = new Date();
            d.setUTCHours(0, 0, 0, 0);
            return d.getTime();
        },
        getNextLottoUTC() {
            const d = new Date();
            const day = d.getUTCDay();
            let daysUntilMonday = (1 + 7 - day) % 7;
            if (daysUntilMonday === 0) daysUntilMonday = 7;
            d.setUTCDate(d.getUTCDate() + daysUntilMonday);
            d.setUTCHours(0, 0, 0, 0);
            return d.getTime();
        },
        checkPageStates() {
            const path = window.location.pathname;
            const mainBody = document.getElementById('mainBody');

            if (path === '/millionaires/donate.php') {
                if (mainBody && mainBody.textContent.includes('You have already donated your max amount')) {
                    GM_setValue('mam_vault_next_reset', (this.getMidnightUTC() + 86400000).toString());
                    StateManager.broadcast('DAILIES_UPDATE');
                }
            } else if (path === '/play_lotto.php') {
                if (mainBody && mainBody.textContent.includes('You have already played this week')) {
                    GM_setValue('mam_lotto_next_check', this.getNextLottoUTC().toString());
                    StateManager.broadcast('DAILIES_UPDATE');
                }
            }
        },
        updateUI() {
            const now = Date.now();
            const vaultBtn = document.getElementById('btn-vault-alert');
            const lottoBtn = document.getElementById('btn-lotto-alert');
            const vipBtn = document.getElementById('btn-vip-alert');

            if (vaultBtn) {
                const isEnabled = StateManager.state.config.storeAutomations.includes('Vault');
                const nextVault = parseInt(GM_getValue('mam_vault_next_reset', '0'), 10);
                vaultBtn.style.display = (isEnabled && now > nextVault) ? 'inline-block' : 'none';
            }

            if (lottoBtn) {
                const isEnabled = StateManager.state.config.storeAutomations.includes('Lotto');
                const nextLotto = parseInt(GM_getValue('mam_lotto_next_check', '0'), 10);
                lottoBtn.style.display = (isEnabled && now > nextLotto) ? 'inline-block' : 'none';
            }

            if (vipBtn) {
                const isEnabled = StateManager.state.config.storeAutomations.includes('VIP');
                const nextAlert = parseInt(GM_getValue('mam_vip_next_alert', '0'), 10);
                const vipExp = parseInt(GM_getValue('mam_vip_expiration', '0'), 10);

                const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
                const alertLeadBufferMs = 1 * 24 * 60 * 60 * 1000; // ~8 days remaining (1d before 7d min room)
                const remainingVipMs = vipExp > 0 ? (vipExp - now) : null;

                const isInRenewalWindow = remainingVipMs === null
                    ? true
                    : (remainingVipMs <= (sevenDaysMs + alertLeadBufferMs));

                const isSnoozeCleared = nextAlert === 0 || now >= nextAlert;

                if (isEnabled && isInRenewalWindow && isSnoozeCleared) {
                    vipBtn.style.display = 'inline-block';
                    vipBtn.title = "Renew VIP (Click to open profile & renew)";
                } else {
                    vipBtn.style.display = 'none';
                }
            }
        }
    };

    const ShoutboxManager = {
        observer: null,
        init() {
            this.injectReconnectButton();
            this.evaluateState();
            window.addEventListener('mam-config-updated', (e) => {
                if (e.detail.key === 'socialGifting') this.evaluateState();
            });
        },
        injectReconnectButton() {
            const sbTabs = document.getElementById('sbMenuTabs');
            if (sbTabs && !document.getElementById('mam-sb-reconnect')) {
                const reconnectLi = document.createElement('li');
                reconnectLi.style.cssText = 'float: right; list-style: none; margin: 4px 10px 0 0;';

                const reconnectBtn = document.createElement('a');
                reconnectBtn.id = 'mam-sb-reconnect';
                reconnectBtn.className = 'mam-emoji';
                reconnectBtn.innerHTML = `<img src="${icons.refresh}" alt="refresh" style="width: 14px; height: 14px; display: block; filter: var(--mam-shadow-emoji);">`;
                reconnectBtn.title = "Reconnect Shoutbox";
                reconnectBtn.style.cssText = 'cursor: pointer; opacity: 0.6; transition: opacity 0.2s; display: block;';

                reconnectBtn.onmouseover = () => { reconnectBtn.style.opacity = '1'; };
                reconnectBtn.onmouseout = () => { reconnectBtn.style.opacity = '0.6'; };

                reconnectBtn.onclick = (e) => {
                    e.preventDefault();
                    Logger.log(`${logIcon('load', 13)} Reconnecting shoutbox...`);

                    try {
                        const liveSbf = document.querySelector('#sbf .blockBodyCon');

                        if (liveSbf) {
                            const scrollObserver = new MutationObserver((mutations, obs) => {
                                for (let m of mutations) {
                                    if (m.addedNodes.length > 0) {
                                        const chatContainer = document.querySelector('#sbf');
                                        if (chatContainer) {
                                            setTimeout(() => {
                                                chatContainer.scrollTop = chatContainer.scrollHeight;
                                                Logger.log(`${logIcon('check', 13)} Shoutbox reconnected.`);
                                            }, 100);
                                        }
                                        obs.disconnect();
                                        break;
                                    }
                                }
                            });
                            scrollObserver.observe(liveSbf, { childList: true });
                        }

                        const resetScript = document.createElement('script');
                        resetScript.textContent = `
                            (() => {
                                if (typeof updateTimer !== 'undefined') clearInterval(updateTimer);
                                if (typeof sbLoadAjax !== 'undefined' && sbLoadAjax !== null) {
                                    try { sbLoadAjax.abort(); } catch(err) {}
                                }
                                if (typeof $ !== 'undefined' && $.fn && $.fn.dialog) {
                                    try { $('.ui-dialog-content').dialog('close'); } catch(err) {}
                                }

                                minID = 0;
                                maxID = 0;
                                shoutboxInitial = true;
                                sbLastAction = null;
                                if (typeof sb_paused !== 'undefined') sb_paused = false;

                                const sbfCon = document.querySelector('#sbf .blockBodyCon');
                                if (sbfCon) sbfCon.innerHTML = '<a id="loadMore" class="loadMore" onclick="sbLoad(\\'append\\')">Load Older</a>';

                                document.querySelectorAll('#sbform input').forEach(el => el.disabled = false);
                                if (typeof $ !== 'undefined') {
                                    $('#sbform').off('submit').on('submit', function() { return submitShout(); });
                                }

                                if (typeof startSBupdate === 'function') {
                                    startSBupdate();
                                }
                            })();
                        `;
                        document.body.appendChild(resetScript);
                        resetScript.remove();

                    } catch (err) {
                        Logger.log(`${logIcon('error', 13)} Reconnect failed. Please refresh.`);
                    }
                };

                reconnectLi.appendChild(reconnectBtn);
                sbTabs.appendChild(reconnectLi);
            }
        },
        evaluateState() {
            const isEnabled = StateManager.state.config.socialGifting.includes('Shoutbox');
            const sbMenuMain = document.getElementById('sbMenuMain');
            if (!sbMenuMain) return;

            if (isEnabled) {
                if (!this.observer) {
                    this.observer = new MutationObserver((mutations) => {
                        if (mutations.some(m => m.addedNodes.length > 0)) this.modifyMenu(sbMenuMain);
                    });
                    this.observer.observe(sbMenuMain, { childList: true });
                }
                this.modifyMenu(sbMenuMain);
            } else {
                if (this.observer) {
                    this.observer.disconnect();
                    this.observer = null;
                }
                this.removeModifications(sbMenuMain);
            }
        },
        removeModifications(sbMenuMain) {
            const ul = sbMenuMain.querySelector('ul[data-uid]');
            if (ul && ul.dataset.mpModified) {
                delete ul.dataset.mpModified;
                const customRow = ul.querySelector('.mam-sb-actions');
                if (customRow) customRow.remove();
                const closeBtn = ul.querySelector('.mam-close-menu');
                if (closeBtn) closeBtn.remove();
            }
        },
        modifyMenu(sbMenuMain) {
            const ul = sbMenuMain.querySelector('ul[data-uid]');
            if (!ul || ul.dataset.mpModified) return;
            ul.dataset.mpModified = "true";
            ul.style.position = 'relative';

            const uid = ul.dataset.uid;
            const sbunLi = ul.querySelector('#sbun');

            if (sbunLi) {
                sbunLi.style.setProperty('padding-top', '4px', 'important');
                sbunLi.style.setProperty('padding-bottom', '4px', 'important');

                const usernameSpan = sbunLi.querySelector('span[data-uc]');
                const username = usernameSpan ? usernameSpan.textContent.trim() : "User";
                if (usernameSpan && !usernameSpan.parentElement.matches('a')) {
                    const userLink = document.createElement('a');
                    userLink.href = username && username !== 'User' ? `/user/${encodeURIComponent(username)}` : `/u/${uid}`;
                    userLink.target = "_blank";
                    userLink.style.textDecoration = "none";
                    usernameSpan.replaceWith(userLink);
                    userLink.appendChild(usernameSpan);
                }

                const pmIcon = sbunLi.querySelector('a[href^="/sendmessage.php"]');
                if (pmIcon) {
                    const actionRow = document.createElement('li');
                    actionRow.className = 'mam-sb-actions';
                    actionRow.style.cssText = 'display: flex; gap: 12px; align-items: center; margin-top: 4px; padding-left: 0px; list-style: none;';

                    pmIcon.style.display = 'flex';
                    pmIcon.style.alignItems = 'center';
                    actionRow.appendChild(pmIcon);

                    // --- GIFT POINTS ---
                    const giftPointsBtn = document.createElement('span');
                    giftPointsBtn.className = 'mam-emoji';
                    giftPointsBtn.innerHTML = `<img src="${icons.gift}" style="width: 14px; height: 14px; display: block;">`;
                    giftPointsBtn.style.cssText = 'cursor: pointer; display: flex; align-items: center; transition: transform 0.2s;';
                    giftPointsBtn.title = "Gift Points";
                    giftPointsBtn.onmouseover = () => giftPointsBtn.style.transform = 'scale(1.2)';
                    giftPointsBtn.onmouseout = () => giftPointsBtn.style.transform = 'scale(1)';
                    giftPointsBtn.onclick = async (e) => {
                        e.stopPropagation();
                        let defaultPoints = StateManager.state.config.giftAmount;
                        if (defaultPoints === 'Max') defaultPoints = '1000';

                        const amount = window.prompt(`Enter points to gift ${username} (5-1000):`, defaultPoints);
                        if (amount !== null) {
                            const numAmount = parseInt(amount, 10);
                            if (numAmount >= 5 && numAmount <= 1000) {
                                if (typeof hideSBmenu === 'function') hideSBmenu();
                                try {
                                    await Engine.enforceRateLimit(2000);
                                    const resp = await fetch(`/json/bonusBuy.php?spendtype=gift&amount=${numAmount}&giftTo=${uid}`);
                                    const data = await resp.json();
                                    Engine.lastApiCall = Date.now();

                                    if (data.success) {
                                        Logger.log(`${logIcon('check', 13)} ${numAmount} BP to ${username}`);
                                        if (data.seedbonus !== undefined) StateManager.updateBP(parseInt(data.seedbonus, 10));
                                    } else {
                                        Logger.log(`${logIcon('error', 13)} ${username}: ${data.error}`);
                                    }
                                } catch (err) {
                                    Logger.log(`${logIcon('error', 13)} Network error sending gift.`);
                                }
                            } else {
                                alert("Invalid amount. Must be between 5 and 1000.");
                            }
                        }
                    };
                    actionRow.appendChild(giftPointsBtn);

                    // --- GIFT WEDGE ---
                    const giftWedgeBtn = document.createElement('span');
                    giftWedgeBtn.className = 'mam-emoji';
                    giftWedgeBtn.innerHTML = `<img src="${icons.cheese}" style="width: 14px; height: 14px; display: block;">`;
                    giftWedgeBtn.style.cssText = 'cursor: pointer; display: flex; align-items: center; transition: transform 0.2s;';
                    giftWedgeBtn.title = "Gift Freeleech Wedge";
                    giftWedgeBtn.onmouseover = () => giftWedgeBtn.style.transform = 'scale(1.2)';
                    giftWedgeBtn.onmouseout = () => giftWedgeBtn.style.transform = 'scale(1)';
                    giftWedgeBtn.onclick = async (e) => {
                        e.stopPropagation();
                        if (window.confirm(`Send 1 Freeleech Wedge to ${username}?`)) {
                            if (typeof hideSBmenu === 'function') hideSBmenu();
                            try {
                                await Engine.enforceRateLimit(2000);
                                const resp = await fetch(`/json/bonusBuy.php?spendtype=sendWedge&giftTo=${uid}`);
                                const data = await resp.json();
                                Engine.lastApiCall = Date.now();

                                if (data.success) {
                                    Logger.log(`${logIcon('check', 13)} Wedge to ${username}`);
                                    if (data.seedbonus !== undefined) StateManager.updateBP(parseInt(data.seedbonus, 10));
                                } else {
                                    Logger.log(`${logIcon('error', 13)} ${username}: ${data.error}`);
                                }
                            } catch (err) {
                                Logger.log(`${logIcon('error', 13)} Network error sending wedge.`);
                            }
                        }
                    };
                    actionRow.appendChild(giftWedgeBtn);
                    sbunLi.insertAdjacentElement('afterend', actionRow);
                }
            }

            const sbQuote = ul.querySelector('#sbQuote');
            if (sbQuote) {
                sbQuote.style.cssText = 'display: block !important; width: fit-content !important; padding-right: 10px !important; margin-bottom: 2px !important; border-bottom: none !important;';
            }

            ul.querySelectorAll('li').forEach(li => {
                if (li.innerHTML.trim() === '') li.remove();
            });

            if (!ul.querySelector('.mam-close-menu')) {
                const closeBtn = document.createElement('div');
                closeBtn.className = 'mam-close-menu';
                closeBtn.innerHTML = '✖';
                closeBtn.style.cssText = 'position: absolute !important; top: 4px !important; right: 2px !important; cursor: pointer !important; color: #ff4c4c !important; font-weight: bold !important; font-size: 14px !important; z-index: 1000 !important; line-height: 1 !important; padding: 2px 6px !important; margin: 0 !important; border: none !important; background: transparent !important; display: block !important;';
                closeBtn.title = "Close Menu";
                closeBtn.onclick = (e) => {
                    e.stopPropagation();
                    if (typeof hideSBmenu === 'function') {
                        hideSBmenu();
                    } else {
                        sbMenuMain.classList.add('hideMe');
                        const clickedRow = document.querySelector('.sb_clicked_row');
                        if (clickedRow) clickedRow.classList.remove('sb_clicked_row');
                    }
                };
                ul.appendChild(closeBtn);
            }
        }
    };

    // ==========================================
    // 4. UI LOGIC & EVENT ROUTING
    // ==========================================

    const ForumVerifier = {
        init() {
            if (!window.location.pathname.startsWith('/f/t/57795')) return;
            this.evaluateState();
            window.addEventListener('mam-config-updated', (e) => {
                if (e.detail.key === 'socialGifting') this.evaluateState();
            });
        },
        evaluateState() {
            if (StateManager.state.config.socialGifting.includes('Forum')) {
                this.injectButtons();
            } else {
                this.removeButtons();
            }
        },
        removeButtons() {
            document.querySelectorAll('.mam-verify-btn').forEach(btn => btn.remove());
            // Optionally strip blue coloring if disabled
            document.querySelectorAll('td.colhead[data-pid] a[href*="/user/"], td.colhead[data-pid] a[href*="/u/"]').forEach(a => {
                if (a.style.color === 'rgb(94, 185, 255)' || a.style.color === '#5EB9FF') {
                    a.style.removeProperty('color');
                    a.style.removeProperty('font-weight');
                }
            });
        },
        injectButtons() {
            document.querySelectorAll('td[data-pid][align="right"]').forEach(td => {
                const pid = td.dataset.pid;
                const giftContainer = td.previousElementSibling?.querySelector('.mam-forum-gifting-container');
                if (!giftContainer) return;

                // Paint the author's username blue if already gifted
                if (ThreadDB.isGifted(pid)) {
                    const authorLink = td.closest('.coltable').querySelector('td.colhead[data-pid] a[href*="/user/"], td.colhead[data-pid] a[href*="/u/"]');
                    if (authorLink) {
                        authorLink.style.setProperty('color', '#5EB9FF', 'important');
                        authorLink.style.fontWeight = 'bold';
                    }
                }

                if (giftContainer.querySelector('.mam-verify-btn')) return;

                const verifyBtn = document.createElement('span');
                verifyBtn.className = 'mam-emoji mam-verify-btn';

                if (ThreadDB.isVerified(pid)) {
                    this.setResult(verifyBtn, icons.check, "Passed (Cached)");
                } else {
                    verifyBtn.classList.add('mam-hover-scale');
                    verifyBtn.innerHTML = `<img src="${icons.search}" style="width: 14px; height: 14px; display: block;">`;
                    verifyBtn.title = "Verify 2nd/3rd Upload Rule (May 6, 2020)";
                    verifyBtn.style.cssText = "cursor: pointer; display: flex; align-items: center;";
                    verifyBtn.onclick = () => this.verifyPost(pid, verifyBtn);
                }

                giftContainer.appendChild(verifyBtn);
            });
        },

        async verifyPost(pid, btn) {
            btn.onclick = null; // Prevent multi-clicks
            btn.classList.remove('mam-hover-scale');
            btn.innerHTML = `<img src="${icons.load}" style="width: 14px; height: 14px; display: block;">`;
            btn.title = "Parsing and validating...";

            const postTd = document.getElementById(`postID${pid}`);
            const headerTd = document.querySelector(`td[data-pid="${pid}"]`);
            const authorLink = headerTd ? headerTd.querySelector('a[href*="/user/"], a[href*="/u/"]') : null;

            if (!postTd || !authorLink) {
                this.setResult(btn, icons.error, "Failed to parse author or post body.");
                return;
            }

            const parsedAuthor = parseProfileHref(authorLink.getAttribute('href'));
            const pmReceiverMatch = headerTd.closest('tr')?.querySelector('td.row2 a[href*="receiver="]')?.href.match(/receiver=(\d+)/);
            const authorUid = parsedAuthor.uid || (pmReceiverMatch ? pmReceiverMatch[1] : null);
            if (!authorUid) {
                this.setResult(btn, icons.error, "Failed to resolve author UID.");
                return;
            }
            const links = postTd.querySelectorAll('a[href*="/t/"]');
            const ids = new Set();

            links.forEach(a => {
                const match = a.getAttribute('href').match(/\/t\/(\d+)/);
                if (match) ids.add(match[1]);
            });

            if (ids.size < 3) {
                this.setResult(btn, icons.error, `Found ${ids.size} unique links. Need at least 3.`);
                return;
            }

            const validDates = [];
            let hiddenCount = 0;
            let passed = false;
            const cutoff = new Date('2020/05/06').getTime();

            for (const id of ids) {
                try {
                    await Engine.enforceRateLimit(2000, 'background');

                    const formData = new URLSearchParams();
                    formData.append('tor[id]', id.toString());
                    formData.append('tor[searchType]', 'all');
                    formData.append('tor[searchIn]', 'torrents');

                    const res = await fetch('/tor/js/loadSearchJSONbasic.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                            'Accept': 'application/json, text/javascript, */*; q=0.01'
                        },
                        body: formData
                    });

                    if (res.ok) {
                        const json = await res.json();
                        if (json.data && json.data.length > 0) {
                            const tor = json.data[0];

                            // Safeguard: Ensure backend actually searched our target ID
                            if (tor.id.toString() !== id.toString()) {
                                Logger.log(`API query anomaly for ID ${id}. Received ${tor.id}`);
                                continue;
                            }

                            if (tor.ownership === "[]") {
                                hiddenCount++;
                                continue;
                            }

                            let ownerId = null;
                            try {
                                const ownershipArray = JSON.parse(tor.ownership);
                                ownerId = ownershipArray[0];
                            } catch(e) {}

                            if (ownerId && ownerId.toString() === authorUid.toString()) {
                                // Parse YYYY-MM-DD HH:MM:SS safely
                                validDates.push(new Date(tor.added.replace(/-/g, '/')).getTime());
                                validDates.sort((a, b) => a - b);

                                // Check for a passing triplet immediately after parsing a new valid date
                                if (validDates.length >= 3) {
                                    for (let i = 0; i <= validDates.length - 3; i++) {
                                        if (validDates[i + 1] >= cutoff && validDates[i + 2] >= cutoff) {
                                            passed = true;
                                            break;
                                        }
                                    }
                                }
                            }
                        }
                    }
                } catch (e) {
                    Logger.log(`API Error on ID ${id}: ${e.message}`);
                }

                if (passed) break; // Early exit! We found a passing triplet, no need to query more links.
            }

            if (!passed && validDates.length < 3) {
                if ((validDates.length + hiddenCount) >= 3) {
                    this.setResult(btn, icons.lock, "User uploads are hidden.");
                } else {
                    this.setResult(btn, icons.error, `Only ${validDates.length} links verified as owned by user. Need 3.`);
                }
                return;
            }

            if (passed) ThreadDB.markVerified(pid);

            this.setResult(btn, passed ? icons.check : icons.error, passed ? "Passed: 2nd and 3rd uploads are >= 2020-05-06" : "Failed: Eligible uploads pre-date 2020-05-06");
        },

        setResult(btn, iconUrl, msg) {
            btn.innerHTML = `<img src="${iconUrl}" style="width: 14px; height: 14px; display: block;">`;
            btn.title = msg;
            btn.style.cursor = 'default';
        }
    };

    const FirstUploadVerifier = {
        init() {
            if (!window.location.pathname.startsWith('/f/t/35296')) return;
            this.evaluateState();
            window.addEventListener('mam-config-updated', (e) => {
                if (e.detail.key === 'socialGifting') this.evaluateState();
            });
        },
        evaluateState() {
            if (StateManager.state.config.socialGifting.includes('Forum')) {
                this.injectButtons();
            } else {
                this.removeButtons();
            }
        },
        removeButtons() {
            document.querySelectorAll('.mam-verify-1st-btn').forEach(btn => btn.remove());
            document.querySelectorAll('td.colhead[data-pid] a[href*="/user/"], td.colhead[data-pid] a[href*="/u/"]').forEach(a => {
                if (a.style.color === 'rgb(94, 185, 255)' || a.style.color === '#5EB9FF') {
                    a.style.removeProperty('color');
                    a.style.removeProperty('font-weight');
                }
            });
        },
        injectButtons() {
            document.querySelectorAll('td[data-pid][align="right"]').forEach(td => {
                const pid = td.dataset.pid;
                const giftContainer = td.previousElementSibling?.querySelector('.mam-forum-gifting-container');
                if (!giftContainer) return;

                if (ThreadDB.isThanked(pid)) {
                    const authorLink = td.closest('.coltable').querySelector('td.colhead[data-pid] a[href*="/user/"], td.colhead[data-pid] a[href*="/u/"]');
                    if (authorLink) {
                        authorLink.style.setProperty('color', '#5EB9FF', 'important');
                        authorLink.style.fontWeight = 'bold';
                    }
                }

                if (giftContainer.querySelector('.mam-verify-1st-btn')) return;

                const verifyBtn = document.createElement('span');
                verifyBtn.className = 'mam-emoji mam-verify-1st-btn';
                verifyBtn.style.cssText = "display: flex; align-items: center; margin-left: 2px;";

                if (ThreadDB.isThanked(pid)) {
                    this.setResult(verifyBtn, icons.check, "Passed & Thanked");
                } else if (ThreadDB.isVerified1st(pid)) {
                    const cachedData = ThreadDB.get1stData(pid);
                    this.morphNextState(verifyBtn, pid, cachedData.tid, cachedData.dk, !!cachedData.sn, !!cachedData.fr, giftContainer);
                } else {
                    verifyBtn.classList.add('mam-hover-scale');
                    verifyBtn.innerHTML = `<img src="${icons.search}" style="width: 14px; height: 14px; display: block;">`;
                    verifyBtn.title = "Verify 1st Upload Rules";
                    verifyBtn.style.cursor = "pointer";
                    verifyBtn.onclick = () => this.verifyPost(pid, verifyBtn, giftContainer);
                }

                giftContainer.appendChild(verifyBtn);
            });
        },
        async verifyPost(pid, btn, giftContainer) {
            btn.onclick = null;
            btn.classList.remove('mam-hover-scale');
            btn.innerHTML = `<img src="${icons.load}" style="width: 14px; height: 14px; display: block;">`;
            btn.title = "Validating upload history...";

            const postTd = document.getElementById(`postID${pid}`);
            const headerTd = document.querySelector(`td[data-pid="${pid}"]`);
            const authorLink = headerTd ? headerTd.querySelector('a[href*="/user/"], a[href*="/u/"]') : null;

            if (!postTd || !authorLink) {
                this.setResult(btn, icons.error, "Failed to parse author or post.");
                return;
            }

            const parsedAuthor = parseProfileHref(authorLink.getAttribute('href'));
            const pmReceiverMatch = headerTd.closest('tr')?.querySelector('td.row2 a[href*="receiver="]')?.href.match(/receiver=(\d+)/);
            const authorUid = parsedAuthor.uid || (pmReceiverMatch ? pmReceiverMatch[1] : null);
            if (!authorUid) {
                this.setResult(btn, icons.error, "Failed to resolve author UID.");
                return;
            }

            const aTags = postTd.querySelectorAll('a[href*="/t/"]');
            let claimedTid = null;
            for (const a of aTags) {
                const match = a.getAttribute('href').match(/\/t\/(\d+)/);
                if (match) {
                    claimedTid = match[1];
                    break;
                }
            }

            if (!claimedTid) {
                this.setResult(btn, icons.error, "No torrent link found in post.");
                return;
            }

            try {
                await Engine.enforceRateLimit(2000, 'background');

                const formData = new URLSearchParams();
                formData.append('tor[uploader]', `u${authorUid}`);
                formData.append('com[sortType]', 'dateAsc');
                formData.append('searchType', 'Torrents');
                formData.append('perPage', '20');

                const res = await fetch('/tor/json/search.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                        'Accept': 'application/json, text/javascript, */*; q=0.01'
                    },
                    body: formData
                });

                if (!res.ok) throw new Error("API Failure");
                const json = await res.json();

                if (!json.data || json.data.length === 0) {
                    this.setResult(btn, icons.error, "User has no uploads or uploads are hidden.");
                    return;
                }

                const oldestUpload = json.data[0];

                let ownerId = null;
                try {
                    const ownershipArray = JSON.parse(oldestUpload.ownership);
                    ownerId = ownershipArray[0];
                } catch(e) {}

                if (ownerId && ownerId.toString() !== authorUid.toString()) {
                    this.setResult(btn, icons.error, "API failed to filter by uploader. Aborting safety check.");
                    return;
                }

                if (oldestUpload.id.toString() !== claimedTid.toString()) {
                    this.setResult(btn, icons.error, `Failed: Not their first upload. (Oldest is ID ${oldestUpload.id})`);
                    return;
                }

                const seeders = parseInt(oldestUpload.seeders, 10) || 0;
                const snatches = parseInt(oldestUpload.times_completed, 10) || 0;

                if (seeders < 1) {
                    this.setResult(btn, icons.error, "Failed: Torrent is not currently seeding.");
                    return;
                }
                if (snatches < 1) {
                    this.setResult(btn, icons.error, "Failed: Torrent has zero snatches.");
                    return;
                }

                const haveSnatched = !!oldestUpload.my_snatched;
                const isFree = (oldestUpload.free == 1 || oldestUpload.vip == 1 || oldestUpload.fl_vip == 1 || oldestUpload.personal_freeleech == 1);
                const dlKey = json.dlKey || "";

                ThreadDB.markVerified1st(pid, claimedTid, dlKey, haveSnatched, isFree);
                this.morphNextState(btn, pid, claimedTid, dlKey, haveSnatched, isFree, giftContainer);

            } catch (e) {
                this.setResult(btn, icons.error, `API Error: ${e.message}`);
            }
        },
        morphNextState(btn, pid, tid, dlKey, haveSnatched, isFree, container) {
            // Fallback parse if injected from an old cache load missing the tid
            let targetTid = tid;
            if (!targetTid) {
                const postTd = document.getElementById(`postID${pid}`);
                const aTags = postTd?.querySelectorAll('a[href*="/t/"]');
                for (const a of (aTags || [])) {
                    const match = a.getAttribute('href').match(/\/t\/(\d+)/);
                    if (match) { targetTid = match[1]; break; }
                }
            }

            if (!haveSnatched) {
                btn.classList.add('mam-hover-scale');
                btn.innerHTML = `<img src="${icons.data}" style="width: 14px; height: 14px; display: block;">`;
                btn.title = "Create snatch link (FL/Ratio)";
                btn.style.cursor = 'pointer';

                btn.onclick = (e) => {
                    e.preventDefault();
                    if (!targetTid) return alert("Could not locate Torrent ID in post.");

                    let useFl = false;
                    if (!isFree) {
                        const input = window.prompt("This torrent uses ratio.\n\nType 'FL' to use a Freeleech Wedge.\nLeave blank and click OK to use Normal Ratio.\n(Click Cancel to abort)");
                        if (input === null) return;
                        if (input.trim().toUpperCase() === 'FL') useFl = true;
                    }

                    const baseUrl = dlKey ? `/tor/download.php/${dlKey}?tid=${targetTid}` : `/tor/download.php?tid=${targetTid}`;
                    const url = `${baseUrl}${useFl ? '&fl' : ''}`;

                    btn.onclick = null;
                    btn.title = "Download Torrent";

                    // Inject the real physical link, tinting the icon green so the user knows it changed states
                    btn.innerHTML = `<a href="${url}" style="display: block; width: 100%; height: 100%;"><img src="${icons.data}" style="width: 14px; height: 14px; display: block; filter: hue-rotate(240deg) saturate(2);"></a>`;

                    const aTag = btn.querySelector('a');
                    aTag.onclick = () => {
                        Logger.log(`${logIcon('check', 13)} Torrent downloaded.`);
                        ThreadDB.markVerified1st(pid, targetTid, dlKey, true, isFree);

                        // Delay morphing slightly to ensure the browser registers the click on the <a> tag
                        setTimeout(() => {
                            this.morphNextState(btn, pid, targetTid, dlKey, true, isFree, container);
                        }, 150);
                    };
                };
            } else {
                btn.classList.add('mam-hover-scale');
                btn.innerHTML = `<img src="${icons.gift}" style="width: 14px; height: 14px; display: block; filter: hue-rotate(240deg) saturate(2);">`;
                btn.title = "Send 5000 BP via Torrent Thanks API";
                btn.style.cursor = 'pointer';

                btn.onclick = async (e) => {
                    e.preventDefault();
                    if (!targetTid) return alert("Could not locate Torrent ID in post.");

                    const headerTd = document.querySelector(`td[data-pid="${pid}"]`);
                    const authorLink = headerTd ? headerTd.querySelector('a[href*="/user/"], a[href*="/u/"]') : null;
                    const username = authorLink ? authorLink.textContent.trim() : "User";

                    const amountStr = window.prompt(`Enter Points to send ${username} via Torrent Thanks (Must be multiple of 50):`, "5000");
                    if (!amountStr) return;

                    const amount = parseInt(amountStr, 10);
                    if (isNaN(amount) || amount < 50 || amount > 5000 || amount % 50 !== 0) {
                        return alert("Invalid amount. Must be 50-5000 and a multiple of 50.");
                    }

                    btn.onclick = null;
                    btn.classList.remove('mam-hover-scale');
                    btn.innerHTML = `<img src="${icons.load}" style="width: 14px; height: 14px; display: block;">`;

                    try {
                        await Engine.enforceRateLimit(2000);
                        const resp = await fetch(`/json/bonusBuy.php?spendtype=thanks&tid=${targetTid}&points=${amount}`);
                        const data = await resp.json();
                        Engine.lastApiCall = Date.now();

                        if (data.success) {
                            Logger.log(`${logIcon('check', 13)} Sent ${amount} BP Thanks to ${username}!`);
                            ThreadDB.markThanked(pid);
                            this.setResult(btn, icons.check, "Passed & Thanked");

                            if (authorLink) {
                                authorLink.style.setProperty('color', '#5EB9FF', 'important');
                                authorLink.style.fontWeight = 'bold';
                            }
                        } else {
                            alert(`Error: ${data.error}`);
                            Logger.log(`${logIcon('error', 13)} Thanks API Error: ${data.error}`);
                            this.morphNextState(btn, pid, targetTid, dlKey, haveSnatched, isFree, container);
                        }
                    } catch (err) {
                        Logger.log(`${logIcon('error', 13)} Network error sending Thanks.`);
                        this.morphNextState(btn, pid, targetTid, dlKey, haveSnatched, isFree, container);
                    }
                };
            }
        },
        setResult(btn, iconUrl, msg) {
            btn.innerHTML = `<img src="${iconUrl}" style="width: 14px; height: 14px; display: block;">`;
            btn.title = msg;
            btn.style.cursor = 'default';
        }
    };

    const ForumManager = {
        init() {
            if (window.location.pathname.startsWith('/f/t/')) {
                this.evaluateState();
                window.addEventListener('mam-config-updated', (e) => {
                    if (e.detail.key === 'socialGifting') this.evaluateState();
                });
            }
        },
        evaluateState() {
            if (StateManager.state.config.socialGifting.includes('Forum')) {
                this.injectButtons();
            } else {
                this.removeButtons();
            }
        },
        removeButtons() {
            document.querySelectorAll('.mam-forum-gifting-container').forEach(el => el.remove());
        },
        injectButtons() {
            const pmLinks = document.querySelectorAll('td.row2 a[href*="/sendmessage.php?receiver="]');
            pmLinks.forEach(pmLink => {
                if (pmLink.nextElementSibling && pmLink.nextElementSibling.classList.contains('mam-forum-gifting-container')) return;

                const match = pmLink.href.match(/receiver=(\d+)/);
                if (!match) return;
                const uid = match[1];

                const img = pmLink.querySelector('img');
                let username = "User";
                if (img && img.alt && img.alt.startsWith("PM ")) {
                    username = img.alt.substring(3);
                }

                const postPid = pmLink.closest('tr').querySelector('td[data-pid]')?.dataset.pid;

                pmLink.style.display = 'inline-flex';
                pmLink.style.alignItems = 'center';
                pmLink.style.verticalAlign = 'middle';

                const container = document.createElement('span');
                container.className = 'mam-forum-gifting-container';
                container.style.cssText = 'display: inline-flex; gap: 6px; align-items: center; margin-left: 6px; vertical-align: middle;';

                // Gift Points Button
                const giftBtn = document.createElement('span');
                giftBtn.className = 'mam-emoji';
                giftBtn.innerHTML = `<img src="${icons.gift}" style="width: 14px; height: 14px; display: block;">`;
                giftBtn.style.cssText = 'cursor: pointer; transition: transform 0.2s; display: flex; align-items: center;';
                giftBtn.title = "Gift Points";
                giftBtn.onmouseover = () => giftBtn.style.transform = 'scale(1.2)';
                giftBtn.onmouseout = () => giftBtn.style.transform = 'scale(1)';
                giftBtn.onclick = async (e) => {
                    e.preventDefault();
                    if (!DailyTracker.canGiftManual()) {
                        Logger.log(`${logIcon('stop', 13)} Server daily limit reached.`);
                        return;
                    }
                    let defaultPoints = StateManager.state.config.giftAmount;
                    if (defaultPoints === 'Max') defaultPoints = '1000';
                    const amount = window.prompt(`Enter points to gift ${username} (5-1000):`, defaultPoints);
                    if (amount !== null) {
                        const numAmount = parseInt(amount, 10);
                        if (numAmount >= 5 && numAmount <= 1000) {
                            try {
                                await Engine.enforceRateLimit(2000);
                                const resp = await fetch(`/json/bonusBuy.php?spendtype=gift&amount=${numAmount}&giftTo=${uid}`);
                                const data = await resp.json();
                                Engine.lastApiCall = Date.now();
                                if (data.success) {
                                        Logger.log(`${logIcon('check', 13)} ${numAmount} BP to ${username}`);
                                        DailyTracker.increment();
                                        if (data.seedbonus !== undefined) StateManager.updateBP(parseInt(data.seedbonus, 10));
                                    } else {
                                    let errStr = data.error || "";
                                    if (errStr.toLowerCase().includes("100 gifts") || errStr.toLowerCase().includes("resume tomorrow") || errStr.toLowerCase().includes("max gifts") || errStr.toLowerCase().includes("token")) DailyTracker.setCapReached();
                                    Logger.log(`${logIcon('error', 13)} ${username}: ${errStr}`);
                                }
                            } catch (err) {
                                Logger.log(`${logIcon('error', 13)} Network error sending gift.`);
                            }
                        } else {
                            alert("Invalid amount. Must be between 5 and 1000.");
                        }
                    }
                };
                container.appendChild(giftBtn);

                // Gift Wedge Button
                const wedgeBtn = document.createElement('span');
                wedgeBtn.className = 'mam-emoji';
                wedgeBtn.innerHTML = `<img src="${icons.cheese}" style="width: 14px; height: 14px; display: block;">`;
                wedgeBtn.style.cssText = 'cursor: pointer; transition: transform 0.2s; display: flex; align-items: center;';
                wedgeBtn.title = "Gift Freeleech Wedge";
                wedgeBtn.onmouseover = () => wedgeBtn.style.transform = 'scale(1.2)';
                wedgeBtn.onmouseout = () => wedgeBtn.style.transform = 'scale(1)';
                wedgeBtn.onclick = async (e) => {
                    e.preventDefault();
                    if (window.confirm(`Send 1 Freeleech Wedge to ${username}?`)) {
                        try {
                            await Engine.enforceRateLimit(2000);
                            const resp = await fetch(`/json/bonusBuy.php?spendtype=sendWedge&giftTo=${uid}`);
                            const data = await resp.json();
                            Engine.lastApiCall = Date.now();

                            if (data.success) {
                                Logger.log(`${logIcon('check', 13)} Wedge to ${username}`);
                                if (data.seedbonus !== undefined) StateManager.updateBP(parseInt(data.seedbonus, 10));

                                if (window.location.pathname.startsWith('/f/t/57795') && postPid) {
                                    ThreadDB.markGifted(postPid);
                                    const authorLink = pmLink.closest('.coltable').querySelector('td.colhead[data-pid] a[href*="/user/"], td.colhead[data-pid] a[href*="/u/"]');
                                    if (authorLink) {
                                        authorLink.style.setProperty('color', '#5EB9FF', 'important');
                                        authorLink.style.fontWeight = 'bold';
                                    }
                                }
                            } else {
                                Logger.log(`${logIcon('error', 13)} ${username}: ${data.error || "Unknown error"}`);
                            }
                        } catch (err) {
                            Logger.log(`${logIcon('error', 13)} Network error sending wedge.`);
                        }
                    }
                };
                container.appendChild(wedgeBtn);

                pmLink.parentNode.insertBefore(container, pmLink.nextSibling);
            });
        }
    };

    const NotificationManager = {
        init() {
            this.bindOptimisticClicks();
            this.checkUrlTriggers();
        },
        bindOptimisticClicks() {
            const map = [
                { selectors: ['#pmMess'], type: 'pm' },
                { selectors: ['#topicWatch', 'a[href^="/forums/subscriptions.php/newPosts"]'], type: 'topic' },
                { selectors: ['#ticketWatch'], type: 'ticket' },
                { selectors: ['#requestWatch'], type: 'request' }
            ];

            map.forEach(group => {
                group.selectors.forEach(sel => {
                    document.querySelectorAll(sel).forEach(el => {
                        el.addEventListener('click', () => this.clearNotif(group.type));
                        el.addEventListener('auxclick', (e) => { if(e.button === 1) this.clearNotif(group.type); });
                    });
                });
            });
        },
        checkUrlTriggers() {
            const path = window.location.pathname;
            const search = window.location.search;

            if (path === '/messages.php' && search.includes('action=viewmailbox')) {
                this.clearNotif('pm');
            } else if (path === '/forums/subscriptions.php/newPosts') {
                this.clearNotif('topic');
            } else if (path === '/ticket.php/myTickets') {
                this.clearNotif('ticket');
            } else if (path === '/tor/requests.php' && search.includes('tor[viewType]=vfn')) {
                this.clearNotif('request');
            }
        },
        clearNotif(type) {
            this.hideLocal(type);
            StateManager.broadcast('NOTIF_CLEARED', { type });
        },
        hideLocal(type) {
            const hideElements = (selectors) => {
                selectors.forEach(sel => {
                    document.querySelectorAll(sel).forEach(el => {
                        el.classList.add('hideMe');
                        el.style.setProperty('display', 'none', 'important');
                    });
                });
            };

            switch(type) {
                case 'pm':
                    hideElements(['#pmMess']);
                    break;
                case 'topic':
                    hideElements(['#topicWatch', 'a[href^="/forums/subscriptions.php/newPosts"]']);
                    break;
                case 'ticket':
                    hideElements(['#ticketWatch']);
                    break;
                case 'request':
                    hideElements(['#requestWatch']);
                    break;
            }
        }
    };

    const UserPageManager = {
        init() {
            if (!/^\/(?:user|u)(?:\/|$)/.test(window.location.pathname)) return;

            const parsedPath = parseProfileHref(window.location.pathname);
            const uidInput = document.querySelector('input[name="uid"]');
            const targetUid = parsedPath.uid || (uidInput && uidInput.value ? uidInput.value.trim() : null);
            const targetUsername = parsedPath.username || null;
            const myUid = StateManager.myUid;
            const myUsername = StateManager.myUsername;

            // Strict Self Check: Scrape VIP expiration table row ONLY on own profile if VIP alerts are enabled
            const isVipAlertEnabled = StateManager.state.config.storeAutomations.includes('VIP');
            const isSelfProfile = Boolean(
                parsedPath.isSelf ||
                (myUid && targetUid && String(myUid) === String(targetUid)) ||
                (myUsername && targetUsername && targetUsername.toLowerCase() === myUsername.toLowerCase()) ||
                (myUsername && parsedPath.username && parsedPath.username.toLowerCase() === myUsername.toLowerCase())
            );

            if (isVipAlertEnabled && isSelfProfile) {
                const sendLog = (icon, text) => {
                    Logger.log(`${logIcon(icon, 13)} ${text}`);
                    StateManager.broadcast('LOGGER_SYNC', { icon, msg: text });
                };

                const rowheads = document.querySelectorAll('td.rowhead');
                for (const rh of rowheads) {
                    if (rh.textContent.trim().toLowerCase().includes('vip expiration')) {
                        const valTd = rh.nextElementSibling;
                        if (valTd) {
                            const dateMatch = valTd.textContent.match(/(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})/);
                            if (dateMatch) {
                                const expTimestamp = new Date(dateMatch[1].replace(/-/g, '/')).getTime();
                                GM_setValue('mam_vip_expiration', expTimestamp.toString());

                                const remainingMs = expTimestamp - Date.now();
                                const maxVipMs = 12.8 * 7 * 24 * 60 * 60 * 1000;
                                const minPurchaseMs = 7 * 24 * 60 * 60 * 1000;
                                const remWeeks = (remainingMs / (7 * 24 * 60 * 60 * 1000)).toFixed(1);
                                const canPurchaseWeek = remainingMs <= (maxVipMs - minPurchaseMs);

                                GM_setValue('mam_auto_renew_vip', '0');

                                const minReserve = StateManager.state.config.minReserve;
                                const currentBP = StateManager.state.currentBP || 0;

                                if (canPurchaseWeek) {
                                    if (currentBP < (minReserve + 1250)) {
                                        sendLog('stop', `VIP: Below BP reserve (${minReserve.toLocaleString('en-US')})`);
                                    } else {
                                        sendLog('load', 'Renewing VIP (Max)...');
                                        (async () => {
                                            try {
                                                await Engine.enforceRateLimit(2000);
                                                const res = await fetch('/json/bonusBuy.php?spendtype=VIP&duration=max', {
                                                    headers: {
                                                        'Accept': 'application/json, text/javascript, */*; q=0.01',
                                                        'X-Requested-With': 'XMLHttpRequest'
                                                    }
                                                });
                                                Engine.lastApiCall = Date.now();

                                                if (res.ok) {
                                                    const data = await res.json();
                                                    if (data.success) {
                                                        sendLog('crown', 'VIP topped off!');
                                                        AuditLogger.add("Renewed VIP status (Max).");
                                                        if (data.seedbonus !== undefined) {
                                                            StateManager.updateBP(parseInt(data.seedbonus, 10));
                                                        }

                                                        const nextAlert = Date.now() + (7 * 24 * 60 * 60 * 1000);
                                                        GM_setValue('mam_vip_next_alert', nextAlert.toString());

                                                        if (data.vip_until) {
                                                            const newExp = new Date(data.vip_until.replace(/-/g, '/')).getTime();
                                                            GM_setValue('mam_vip_expiration', newExp.toString());
                                                            const newWeeks = ((newExp - Date.now()) / (7 * 24 * 60 * 60 * 1000)).toFixed(1);
                                                            valTd.innerHTML = `${data.vip_until}<br>${newWeeks} weeks`;
                                                        }
                                                    } else {
                                                        sendLog('error', `VIP failed: ${data.error || 'Unknown error'}`);
                                                    }
                                                }
                                            } catch (err) {
                                                sendLog('error', `VIP error: ${err.message}`);
                                            }
                                        })();
                                    }
                                } else {
                                    sendLog('crown', `VIP Synced: ${remWeeks} wks`);
                                }

                                if (typeof DailiesManager !== 'undefined') DailiesManager.updateUI();
                                StateManager.broadcast('DAILIES_UPDATE');
                            }
                        }
                        break;
                    }
                }
            }

            const lookupId = targetUid || targetUsername;

            // 1. Revalidation: If user is marked invalid but is no longer disabled on-page, un-disable them
            if ((lookupId || targetUsername) && Database.hasInvalid(lookupId, targetUsername)) {
                const disabledImg = document.querySelector('img[src*="disabledbig.gif"]');
                const disabledText = document.body.textContent.includes('This account has been disabled');

                if (!disabledImg && !disabledText) {
                    Database.removeInvalid(lookupId, targetUsername);
                    Logger.log(`${logIcon('refresh', 13)} ${targetUsername || `UID ${lookupId}`} reinstated. Removed from invalid list.`);
                }
            }

            // 2. Profile Gifting Sync: Hijack native button to route through GiftMAM state
            const sendPointsBtn = document.getElementById('sendPointsDetailP');
            const giftIdInput = document.getElementById('giftid');
            const giftUserInput = document.getElementById('giftusername');
            const bonusGiftInput = document.getElementById('bonusgift');

            if (sendPointsBtn && giftIdInput) {
                sendPointsBtn.addEventListener('click', async (e) => {
                    e.preventDefault();
                    e.stopImmediatePropagation();

                    const rawGiftId = giftIdInput.value ? giftIdInput.value.trim() : '';
                    const giftUid = isNumericId(rawGiftId) ? rawGiftId : targetUid;
                    const targetName = (giftUserInput && giftUserInput.value.trim()) ? giftUserInput.value.trim() : (targetUsername || rawGiftId || 'User');
                    const giftParam = resolveGiftTarget(giftUid || rawGiftId, targetName);
                    const amount = bonusGiftInput ? (parseInt(bonusGiftInput.value, 10) || 100) : 100;

                    if (!DailyTracker.canGiftManual()) {
                        Logger.log(`${logIcon('stop', 13)} Server daily limit reached.`);
                        return;
                    }

                    try {
                        await Engine.enforceRateLimit(2000);
                        const resp = await fetch(`/json/bonusBuy.php?spendtype=gift&amount=${amount}&giftTo=${encodeURIComponent(giftParam)}`);
                        const data = await resp.json();
                        Engine.lastApiCall = Date.now();

                        if (data.success) {
                            Logger.log(`${logIcon('check', 13)} ${amount} BP to ${targetName}`);
                            DailyTracker.increment();

                            if (data.seedbonus !== undefined) {
                                StateManager.updateBP(parseInt(data.seedbonus, 10));
                            }

                            // Cross-reference with active queue: mark gifted and prune
                            Database.add(giftUid || rawGiftId, targetName);
                            QueueManager.users = QueueManager.users.filter(u => {
                                const sameUid = giftUid && u.uid && String(u.uid) === String(giftUid);
                                const sameName = targetName && u.name && u.name.toLowerCase() === targetName.toLowerCase();
                                return !sameUid && !sameName;
                            });
                            QueueManager.markGiftedUI();
                            updateStatsCount();

                            // Trigger site's native post-gift feedback if container exists
                            sendPointsBtn.textContent = ' (Sent!)';
                            setTimeout(() => { sendPointsBtn.textContent = ' Points'; }, 2500);
                        } else {
                            let errStr = data.error || '';
                            if (errStr.toLowerCase().includes("100 gifts") || errStr.toLowerCase().includes("resume tomorrow") || errStr.toLowerCase().includes("max gifts") || errStr.toLowerCase().includes("token")) {
                                DailyTracker.setCapReached();
                            }
                            Logger.log(`${logIcon('error', 13)} ${targetName}: ${errStr}`);
                        }
                    } catch (err) {
                        Logger.log(`${logIcon('error', 13)} Network error sending gift to ${targetName}.`);
                    }
                }, true);
            }
        }
    };

    const KillSwitch = {
        url: 'https://raw.githubusercontent.com/Photaz/GiftMAM/main/config/status.json',
        cacheKey: 'mam_killswitch_status',
        lastCheckKey: 'mam_killswitch_last_check',
        checkInterval: 24 * 60 * 60 * 1000,

        async check() {
            const now = Date.now();
            const lastCheck = parseInt(GM_getValue(this.lastCheckKey, '0'), 10);
            let status = null;

            try {
                status = JSON.parse(GM_getValue(this.cacheKey, 'null'));
            } catch (e) {}

            if (!status || (now - lastCheck) > this.checkInterval) {
                try {
                    const res = await new Promise((resolve, reject) => {
                        GM_xmlhttpRequest({
                            method: 'GET',
                            url: `${this.url}?_t=${now}`,
                            timeout: 5000,
                            onload: (r) => (r.status === 200 ? resolve(r.responseText) : reject()),
                            onerror: reject,
                            ontimeout: reject
                        });
                    });

                    status = JSON.parse(res);
                    GM_setValue(this.cacheKey, JSON.stringify(status));
                    GM_setValue(this.lastCheckKey, now.toString());
                } catch (e) {
                    status = status || { disabled: false };
                }
            }

            if (status && status.disabled) {
                this.kill(status.reason || 'GiftMAM has been sunset by the developer.');
                return true;
            }

            return false;
        },

        kill(reason) {
            const panelEl = document.getElementById('mam-gift-panel');
            if (panelEl) panelEl.remove();

            if (typeof StateManager !== 'undefined') StateManager.releaseExecutionLock();
            if (typeof WakeLock !== 'undefined') WakeLock.release();

            console.warn(`[GiftMAM] Terminated: ${reason}`);
        }
    };

    // Killswitch Gate: Terminate execution before mounting systems if remote disabled flag is active
    if (await KillSwitch.check()) return;
    if (document.getElementById('mam-gift-panel')) return;

    const panel = document.createElement('div');
    panel.id = 'mam-gift-panel';
    panel.innerHTML = panelHTML;
    document.body.appendChild(panel);

    // Initialize Subsystems (State MUST load before Tweaks)
    Thread.init();
    StateManager.init();
    LottoResultsManager.init();
    PageTweaks.init();
    DailiesManager.init();
    NotificationManager.init();
    ShoutboxManager.init();
    ForumManager.init();
    ForumVerifier.init();
    FirstUploadVerifier.init();
    UserPageManager.init();
    Engine.initHeartbeat();
    AuditLogger.render();
    DailyTracker.updateUI();

    // Check upload purchase on page load if balance condition is met
    if (StateManager.state.config.buyAmount !== 'Off' && StateManager.state.currentBP !== null && StateManager.state.currentBP >= StateManager.state.config.buyWhen) {
        Engine.checkUploadPurchase('organic');
    }

    // Dynamically maintain queue metrics on database adjustment events
    const updateStatsCount = () => {
        const countEl = document.getElementById('mam-ui-queue');
        if (countEl) {
            const total = Database.count().toLocaleString('en-US');
            const queueCount = QueueManager.users.length;
            const queueHtml = queueCount > 0 ? ` <span style="color:#00bcd4; font-weight:bold;">(${queueCount})</span>` : '';

            countEl.innerHTML = `${total}${queueHtml}`;

            const dData = DailyTracker.get();
            const softCap = StateManager.state.config.softCap;
            const batchInfo = softCap > 0 ? ` | Soft Limit: ${dData.batchCount}/${softCap}` : '';
            countEl.parentElement.title = `Lifetime Mice Gifted: ${total} | In Queue: ${queueCount}${batchInfo} | Gifted Today: ${dData.totalCount}`;
        }
    };
    window.addEventListener('mam-db-updated', updateStatsCount);

    // Apply persistent visual states on page load and watch for native site AJAX updates
    QueueManager.markGiftedUI();
    QueueManager.initObserver();
    QueueManager.initQueue();
    updateStatsCount();

    // -----------------------------------------------------
    // Configuration Data Binding & Listeners
    // -----------------------------------------------------

    const bindSegment = (id, key) => {
        const container = document.getElementById(id);
        if (!container) return null;

        const updateActive = (val) => {
            container.querySelectorAll('[data-val]').forEach(seg => {
                seg.classList.toggle('active', seg.dataset.val === val);
            });
        };

        updateActive(StateManager.state.config[key]);

        container.addEventListener('click', (e) => {
            const seg = e.target.closest('[data-val]');
            if (!seg) return;
            const val = seg.dataset.val;
            updateActive(val);
            StateManager.updateConfig(key, val);
            if (key === 'buyAmount') toggleBuyWhen();
        });
        return container;
    };

    const bindInput = (id, key, type = 'string', min = null, max = null) => {
        const el = document.getElementById(id);
        if (!el) return;

        if (type === 'checkbox') {
            el.checked = StateManager.state.config[key];
            el.addEventListener('change', (e) => StateManager.updateConfig(key, e.target.checked));
        } else {
            el.value = StateManager.state.config[key];
            el.addEventListener('change', (e) => {
                let val = e.target.value;
                if (type === 'number') {
                    val = parseInt(val, 10) || (min || 0);
                    if (min !== null && val < min) val = min;
                    if (max !== null && val > max) val = max;
                    e.target.value = val;
                } else if (key === 'giftAmount') {
                    if (val.toLowerCase() === 'max') val = 'Max';
                    else {
                        val = parseInt(val, 10) || 100;
                        if (val < 5) val = 5;
                        if (val > 1000) val = 1000;
                    }
                    e.target.value = val;
                }
                StateManager.updateConfig(key, val);
            });
        }
        return el;
    };

    bindInput('mam-cfg-amount', 'giftAmount', 'string');
    bindInput('mam-cfg-reserve', 'minReserve', 'number', 1000, 99999);
    const elSoftCap = bindInput('mam-cfg-soft-cap', 'softCap', 'number', 0, 999999);
    if (elSoftCap) {
        const syncCapChange = (e) => {
            const val = Math.max(0, parseInt(e.target.value, 10) || 0);
            StateManager.updateConfig('softCap', val);
            DailyTracker.updateUI();
            updateStatsCount();
        };
        elSoftCap.addEventListener('input', syncCapChange);
        elSoftCap.addEventListener('change', syncCapChange);
    }
    bindSegment('mam-cfg-buy-amount', 'buyAmount');
    const elBuyWhen = bindInput('mam-cfg-buy-when', 'buyWhen', 'number', 1000, 99999);
    bindInput('mam-cfg-hide-news', 'hideNews', 'checkbox');
    bindInput('mam-cfg-compact', 'compactLayout', 'checkbox');
    bindInput('mam-cfg-support-links', 'supportLinks', 'checkbox');
    bindSegment('mam-cfg-position', 'uiPosition');

    const bindMultiSegment = (id, key) => {
        const container = document.getElementById(id);
        if (!container) return null;

        const updateActive = () => {
            const currentArr = StateManager.state.config[key] || [];
            container.querySelectorAll('[data-val]').forEach(seg => {
                seg.classList.toggle('active', currentArr.includes(seg.dataset.val));
            });
        };

        updateActive();

        container.addEventListener('click', (e) => {
            const seg = e.target.closest('[data-val]');
            if (!seg) return;
            const val = seg.dataset.val;
            let currentArr = [...(StateManager.state.config[key] || [])];
            if (currentArr.includes(val)) {
                currentArr = currentArr.filter(v => v !== val);
            } else {
                currentArr.push(val);
            }
            StateManager.updateConfig(key, currentArr);
            updateActive();
        });
        return container;
    };

    bindMultiSegment('mam-cfg-auto-minimize', 'autoMinimize');
    bindMultiSegment('mam-cfg-auto-hide', 'autoHide');
    bindMultiSegment('mam-cfg-social-gifting', 'socialGifting');
    bindMultiSegment('mam-cfg-store-automations', 'storeAutomations');

    // UI Logic: Disable 'Buy When' if 'Buy Amount' is 'Off'
    const toggleBuyWhen = () => {
        const row = document.getElementById('row-buy-when');
        if (StateManager.state.config.buyAmount === 'Off') {
            row.style.opacity = '0.4';
            elBuyWhen.disabled = true;
        } else {
            row.style.opacity = '1';
            elBuyWhen.disabled = false;
        }
    };
    toggleBuyWhen();

    // News Reset Stub
    const btnResetNews = document.getElementById('btn-reset-news');
    if (btnResetNews) {
        btnResetNews.addEventListener('click', (e) => {
            e.stopPropagation();
            GM_setValue('mam_dismissed_news', '[]');
            PageTweaks.applyHideNews(StateManager.state.config.hideNews);
            Logger.log("Dismissed news cache cleared.");
        });
    }

    // Data Management Systems
    const btnExport = document.getElementById('btn-export');
    if (btnExport) {
        btnExport.addEventListener('click', (e) => {
            e.stopPropagation();
            try {
                const exportStr = Database.exportData();
                navigator.clipboard.writeText(exportStr).then(() => {
                    btnExport.textContent = 'Copied!';
                    Logger.log("Database export payload copied to clipboard.");
                    setTimeout(() => { btnExport.textContent = 'Export'; }, 2000);
                });
            } catch (err) {
                Logger.log(`Export failed: ${err.message}`);
            }
        });
    }

    const btnImport = document.getElementById('btn-import');
    if (btnImport) {
        btnImport.addEventListener('click', (e) => {
            e.stopPropagation();
            const input = window.prompt("Paste your exported GiftMAM (Legacy or Beta) backup payload string string here:");
            if (!input) return;

            const res = Database.importData(input);
            if (res.success) {
                Logger.log(`Import successful! Parsed ${res.count} records via [${res.type}] structure.`);
                QueueManager.markGiftedUI();
            } else {
                window.alert(`Import rejection error: ${res.error}`);
                Logger.log(`Import rejection error: ${res.error}`);
            }
        });
    }

    const btnWipe = document.getElementById('btn-wipe');
    if (btnWipe) {
        btnWipe.addEventListener('click', (e) => {
            e.stopPropagation();
            if (btnWipe.textContent === 'Wipe') {
                btnWipe.textContent = 'Sure?';
                btnWipe.style.backgroundColor = '#990000';
                setTimeout(() => {
                    if (btnWipe.textContent === 'Sure?') {
                        btnWipe.textContent = 'Wipe';
                        btnWipe.style.backgroundColor = '';
                    }
                }, 4000);
            } else if (btnWipe.textContent === 'Sure?') {
                GM_setValue(Database.key, JSON.stringify({ uids: {}, legacy: {}, invalid: {}, optout: {}, archived: 0 }));
                Database.cache = { uids: {}, legacy: {}, invalid: {}, optout: {}, archived: 0 };
                GM_setValue(Database.uidMapKey, '{}');
                Database.uidMapCache = {};
                window.dispatchEvent(new CustomEvent('mam-db-updated'));
                QueueManager.markGiftedUI();

                btnWipe.textContent = 'Wiped!';
                btnWipe.style.backgroundColor = '';
                Logger.log("Database cleared entirely.");
                setTimeout(() => { btnWipe.textContent = 'Wipe'; }, 2000);
            }
        });
    }

    // View Management
    const views = {
        main: document.getElementById('mam-view-main'),
        settings: document.getElementById('mam-view-settings'),
        about: document.getElementById('mam-view-about'),
        audit: document.getElementById('mam-view-audit'),
        changelog: document.getElementById('mam-view-changelog'),
        setGifting: document.getElementById('mam-view-set-gifting'),
        setApi: document.getElementById('mam-view-set-api'),
        setUiWidget: document.getElementById('mam-view-set-ui-widget'),
        setUiSite: document.getElementById('mam-view-set-ui-site'),
        setData: document.getElementById('mam-view-set-data')
    };

    function switchView(targetViewKey) {
        // Hide all views
        Object.values(views).forEach(v => {
            if (v) v.classList.remove('active');
        });

        // Show target
        if (views[targetViewKey]) {
            views[targetViewKey].classList.add('active');
        }

        // Reset header button colors
        const inSettingsTree = ['settings', 'audit', 'setGifting', 'setApi', 'setUiWidget', 'setUiSite', 'setData'].includes(targetViewKey);
        document.getElementById('btn-settings').style.color = inSettingsTree ? 'var(--mam-accent)' : 'var(--mam-text-muted)';
    }

    // Bind Header Buttons
    document.getElementById('btn-settings').addEventListener('click', (e) => {
        e.stopPropagation();
        const inSettingsTree = ['settings', 'audit', 'setGifting', 'setApi', 'setUiWidget', 'setUiSite', 'setData'].some(k => views[k] && views[k].classList.contains('active'));
        switchView(inSettingsTree ? 'main' : 'settings');
    });

    const titleIconBtn = document.getElementById('btn-about-title');
    if (titleIconBtn) {
        titleIconBtn.addEventListener('mouseenter', function() { this.querySelector('img').src = icons.trap; });
        titleIconBtn.addEventListener('mouseleave', function() { this.querySelector('img').src = icons.main; });
        titleIconBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isCurrentlyAbout = views.about.classList.contains('active') || views.changelog.classList.contains('active');
            switchView(isCurrentlyAbout ? 'main' : 'about');
        });
    }

    // Bind Sub-Menu Navigation
    document.querySelectorAll('.mam-menu-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            switchView(btn.dataset.target);
        });
    });

    document.querySelectorAll('.btn-back-settings').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            switchView('settings');
        });
    });

    // Bind Audit Buttons
    document.getElementById('btn-open-audit').addEventListener('click', (e) => {
        e.stopPropagation();
        AuditLogger.render();
        switchView('audit');
    });

    document.getElementById('btn-close-audit').addEventListener('click', (e) => {
        e.stopPropagation();
        switchView('setApi');
    });

    // Bind Changelog Buttons
    document.getElementById('btn-open-changelog').addEventListener('click', (e) => {
        e.stopPropagation();
        switchView('changelog');

        const content = document.getElementById('mam-changelog-content');
        if (content.dataset.loaded) return;

        GM_xmlhttpRequest({
            method: "GET",
            url: "https://api.github.com/repos/Photaz/GiftMAM/releases",
            onload: function(response) {
                if (response.status !== 200) {
                    content.innerHTML = '<div style="color: #d32f2f; text-align: center; margin-top: 20px;">Failed to load release notes.</div>';
                    return;
                }
                try {
                    const releases = JSON.parse(response.responseText);
                    if (releases && releases.length > 0) {
                        let htmlOut = '';
                        releases.forEach(data => {
                            const bodyText = data.body || "*No release notes provided.*";
                            // Strip markdown hashes and convert bullet points for clean UI rendering
                            const formatted = bodyText.replace(/\r\n/g, '<br>').replace(/^- /gm, '• ').replace(/#/g, '');
                            htmlOut += `<div style="margin-bottom: 14px;"><div style="color: #5EB9FF; font-weight: bold; margin-bottom: 6px; font-size: 12px;">${data.name || data.tag_name}</div><div style="color: var(--mam-text);">${formatted}</div></div>`;
                        });
                        content.innerHTML = htmlOut;
                    } else {
                        content.innerHTML = '<div style="color: var(--mam-text-muted); text-align: center; margin-top: 20px;">No release notes found.</div>';
                    }
                    content.dataset.loaded = 'true';
                } catch (e) {
                    content.innerHTML = '<div style="color: #d32f2f; text-align: center; margin-top: 20px;">Error parsing release notes.</div>';
                }
            },
            onerror: function() {
                content.innerHTML = '<div style="color: #d32f2f; text-align: center; margin-top: 20px;">Failed to connect to GitHub.</div>';
            }
        });
    });

    document.getElementById('btn-close-changelog').addEventListener('click', (e) => {
        e.stopPropagation();
        switchView('about');
    });

    document.querySelector('.mam-refresh-btn').addEventListener('click', (e) => {
        e.preventDefault();
        QueueManager.refresh();
    });

    document.getElementById('btn-run').addEventListener('click', (e) => {
        e.preventDefault();
        const btn = e.currentTarget;

        // Prevent double-clicks from starting a new loop while the engine is safely shutting down
        if (btn.classList.contains('stopping') && !StateManager.state.isRunning) return;

        if (!StateManager.state.isRunning) {
            Engine.start();
        } else {
            Engine.stop();
        }
    });

    // Min/Max Logic
    const btnMinimize = document.getElementById('btn-minimize');

    btnMinimize.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.add('minimized');
    });

    panel.addEventListener('click', (e) => {
        if (panel.classList.contains('minimized')) {
            panel.classList.remove('minimized');
            // Wait for 0.2s CSS dimensional transition to finish before snapping to the latest log
            setTimeout(() => {
                if (Logger.el) Logger.el.scrollTop = Logger.el.scrollHeight;
            }, 210);
        }
    });

})();
