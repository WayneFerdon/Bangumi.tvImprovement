// ==UserScript==
// @name         BangumiHotkey
// @namespace    http://tampermonkey.net/
// @version      2026.10.12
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
  if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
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
      onSave();
      return;
    }
  } else {
    gE('#modifyCollect').click();
    onEdit();
  }

  function onEdit(){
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
        onSave();
        return;
      }
      return;
    }
    setTimeout(onEdit, _1s);
  }

  function onSave(isDroped=false){
    const saveBtn = gE('.clearit>#submitBtnO>.inputBtn');
    if(saveBtn) {
      saveBtn.click();
      return;
    }
    setTimeout(onSave, _1s);
  }
}, false);
