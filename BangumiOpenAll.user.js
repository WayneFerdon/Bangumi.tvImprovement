// ==UserScript==
// @name         Bangumi open all
// @namespace    http://tampermonkey.net/
// @version      2026-12-13
// @description  try to take over the world!
// @author       WayneFerdon
// @match        https://bangumi.tv/*/browser*
// @match        https://bangumi.tv/*/list*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=bangumi.tv
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const BTN_ID = 'bgm-open-all-links-btn';
  if (document.getElementById(BTN_ID)) return;

  // ===== 配置 =====
  const CONFIG = {
    // 'subject'：每个条目只打开一次详情页（推荐）
    // 'all'    ：打开所有去重后的 <a> 链接（含收藏/修改等）
    mode: 'subject',
    // 是否只处理当前可见的条目（隐藏的已抛弃条目会被跳过）
    visibleOnly: true,
    // 每个窗口的打开间隔（毫秒）
    delay: 200,
    // 最大打开数量，防止误点打开上千个
    maxOpen: 200,
  };
  // ================

  const btn = document.createElement('button');
  btn.id = BTN_ID;
  btn.type = 'button';
  btn.textContent = '打开全部';
  btn.title = '打开列表中所有条目（已去重）';
  btn.style.cssText = [
    'cursor:pointer',
    'padding:4px 14px',
    'margin-left:8px',
    'border:1px solid #f09199',
    'border-radius:20px',
    'background:transparent',
    'color:#f09199',
    'font-size:13px',
    'line-height:18px',
    'vertical-align:middle',
    'transition:background-color .2s,color .2s',
  ].join(';');
  btn.addEventListener('mouseenter', () => {
    btn.style.background = '#f09199';
    btn.style.color = '#fff';
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.background = 'transparent';
    btn.style.color = '#f09199';
  });

  function collectLinks() {
    const list = document.getElementById('browserItemList');
    if (!list) return [];

    const items = Array.from(list.children).filter((li) => {
      if (!CONFIG.visibleOnly) return true;
      return li.style.display !== 'none';
    });

    const seen = new Set();
    const result = [];

    for (const li of items) {
      const anchors = li.querySelectorAll('a[href]');
      for (const a of anchors) {
        const raw = a.getAttribute('href');
        if (!raw || raw === '#' || raw === '#;' || /^javascript:/i.test(raw)) {
          continue;
        }

        let url;
        try {
          url = new URL(raw, location.href);
        } catch (e) {
          continue;
        }

        // mode=subject 时只保留 /subject/<id> 形式的链接
        if (CONFIG.mode === 'subject' && !/^\/subject\/\d+\/?$/.test(url.pathname)) {
          continue;
        }

        // 按 path + search 去重（同一 subject 的封面/标题只算一次）
        const key = url.pathname + url.search;
        if (seen.has(key)) continue;
        seen.add(key);
        result.push(url.href);
      }
    }

    return result;
  }

  btn.addEventListener('click', () => collectLinks().slice(0, CONFIG.maxOpen).forEach(u => window.open(u, '_blank', 'noopener')))

  const tools = document.getElementById('browserTools');
  if (tools) {
    const sel = document.getElementById('browserTypeSelector');
    if (sel && sel.parentNode === tools) {
      sel.insertAdjacentElement('afterend', btn);
    } else {
      tools.appendChild(btn);
    }
  } else {
    document.body.appendChild(btn);
  }
})();
