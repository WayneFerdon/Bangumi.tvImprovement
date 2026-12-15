// ==UserScript==
// @name         BangumiHotkey
// @namespace    http://tampermonkey.net/
// @version      2026.10.13
// @downloadURL https://github.com/WayneFerdon/Bangumi.tvImprovement/raw/refs/heads/main/BangumiHotkey.user.js
// @updateURL https://github.com/WayneFerdon/Bangumi.tvImprovement/raw/refs/heads/main/BangumiHotkey.user.js
// @description  try to take over the world!
// @author       WayneFerdon
// @include      /^https?:\/\/(?:www\.)?(?:bgm|bangumi)\.tv\/subject\/\d+\/?$/
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// ==/UserScript==

const _1s = 1000, _1m = 60 * _1s, _1h = 60 * _1m, _1d = 24 * _1h, _1w = 7 * _1d;

function gE(ele, mode, parent) { // 获取元素
  if (typeof ele === 'object') return ele;
  if (mode === undefined && parent === undefined) return (isNaN(ele * 1)) ? document.querySelector(ele) : document.getElementById(ele);
  if (mode === 'all') return (parent === undefined) ? document.querySelectorAll(ele) : parent.querySelectorAll(ele);
  if (typeof mode === 'object' && parent === undefined) return mode.querySelector(ele);
}

function cE(name) { // 创建元素
  return document.createElement(name);
}

document.addEventListener('keydown', e => {
  // Ctrl+Q：执行抛弃流程后关闭当前标签页
  const closeAfter = e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey && e.keyCode === 81;
  if ((e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) && !closeAfter) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (closeAfter) {
    e.preventDefault();
    e.stopPropagation();
  }

  const keyCode = e.keyCode;
  const secTab = gE('.secTab');
  if(secTab) {
    const [wish, collect, watching, onhold, dropped] = gE('.secTab>li>a', 'all');
    const handlers = [
      [81, dropped],//q
      [87, wish],//w
      [69, watching],//e
      [82, collect],//r
    ]
    console.log(keyCode)
    for (let [key, ui] of handlers) {
      if (key === -1 || keyCode!==key) continue;
      gE(ui).click();
      onSave(closeAfter);
      return;
    }
  } else {
    gE('#modifyCollect').click();
    onEdit(closeAfter);
  }

  function onEdit(closeAfter){
    const inputs = gE('.collectType>label>input', 'all');
    if(inputs.length){
      const [wish, collect, watching, onhold, dropped] = inputs;
      const handlers = [
        [81, dropped],//q
        [87, wish],//w
        [69, watching],//e
        [82, collect],//r
        [84, onhold],//t
      ]
      for (let [key, ui] of handlers) {
        if (key === -1 || keyCode!==key) continue;
        gE(ui).click();
        onSave(closeAfter);
        return;
      }
      return;
    }
    setTimeout(() => onEdit(closeAfter), _1s);
  }

  function onSave(closeAfter=false){
    const saveBtn = gE('.clearit>#submitBtnO>.inputBtn');
    if(saveBtn) {
      if (closeAfter) {
        const form = gE('#collectBoxForm');
        if (form) {
          // 确保 interest 为 dropped
          const droppedRadio = gE('#dropped');
          if (droppedRadio) droppedRadio.checked = true;

          // 用 fetch 提交，避免页面跳转导致标签页无法关闭
          const params = new URLSearchParams(new FormData(form));
          if (!params.has('update')) params.append('update', saveBtn.value || '保存');

          fetch(form.action, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body: params,
            credentials: 'same-origin',
          }).then(() => {
            window.close();
            // 若浏览器阻止关闭标签页，则刷新以显示最新状态
            setTimeout(() => location.reload(), 500);
          }).catch(() => {
            // 提交失败则回退到正常保存流程
            saveBtn.click();
          });
          return;
        }
      }
      saveBtn.click();
      return;
    }
    setTimeout(() => onSave(closeAfter), _1s);
  }
}, false);
