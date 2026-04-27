// get DOM elements for workspace, snap line,
// delete zone, context menu, counters, status,
// tooltip, code viewer, and running indicator
const workspaceCanvas = document.getElementById('workspaceCanvas');
const snapLine = document.getElementById('snapLine');
const deleteZone = document.getElementById('deleteZone');
const contextMenu = document.getElementById('contextMenu');
const blockCountEl = document.getElementById('blockCount');
const stackCountEl = document.getElementById('stackCount');
const statusMsg = document.getElementById('statusMsg');
const codeTooltip = document.getElementById('codeTooltip');
const tooltipCode = document.getElementById('tooltipCode');
const scriptCodeEl = document.getElementById('scriptCode');
const runningInd = document.getElementById('runningIndicator');

// This makes the palette resizable
const paletteWrap = document.getElementById('paletteWrap');
const paletteResizeHandle = document.getElementById('paletteResizeHandle');
let resizingPalette = false, paletteResizeStartX = 0, paletteResizeStartW = 0;

paletteResizeHandle.addEventListener('mousedown', e => {
  e.preventDefault();
  resizingPalette = true;
  paletteResizeStartX = e.clientX;
  paletteResizeStartW = paletteWrap.offsetWidth;
  paletteResizeHandle.classList.add('dragging');
  document.body.style.cursor = 'ew-resize';
});

document.addEventListener('mousemove', e => {
  if (!resizingPalette) return;
  const newW = Math.max(140, Math.min(420, paletteResizeStartW + (e.clientX - paletteResizeStartX)));
  paletteWrap.style.width = newW + 'px';
});

document.addEventListener('mouseup', () => {
  if (!resizingPalette) return;
  resizingPalette = false;
  paletteResizeHandle.classList.remove('dragging');
  document.body.style.cursor = '';
});

// This handles category tab clicks to show/hide block sections
document.getElementById('categoryTabs').addEventListener('click', e => {
  const tab = e.target.closest('.category-tab');
  if (!tab) return;
  const cat = tab.dataset.cat;
  document.querySelectorAll('.category-tab').forEach(t => t.classList.toggle('active', t === tab));
  document.querySelectorAll('.category-section').forEach(s => s.classList.toggle('active', s.dataset.section === cat));
});

// This tracks current code language for the viewer
let codeLang = 'pseudo';
document.querySelectorAll('.lang-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.lang-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    codeLang = tab.dataset.lang;
    updateScriptViewer();
  });
});

// This resizes the code panel at the bottom
const codePanel = document.getElementById('codePanel');
const codeResizeHandle = document.getElementById('codeResizeHandle');
let resizingCode = false, resizeStartY = 0, resizeStartH = 0;

codeResizeHandle.addEventListener('mousedown', e => {
  e.preventDefault();
  resizingCode = true;
  resizeStartY = e.clientY;
  resizeStartH = codePanel.offsetHeight;
  codeResizeHandle.classList.add('dragging');
  document.body.style.cursor = 'ns-resize';
});

document.addEventListener('mousemove', e => {
  if (!resizingCode) return;
  codePanel.style.height = Math.max(36, Math.min(520, resizeStartH - (e.clientY - resizeStartY))) + 'px';
});

document.addEventListener('mouseup', () => {
  if (!resizingCode) return;
  resizingCode = false;
  codeResizeHandle.classList.remove('dragging');
  document.body.style.cursor = '';
});

// This is the setup the stage canvas for drawing sprites and backdrops
const stageCanvas = document.getElementById('stage');
const ctx = stageCanvas.getContext('2d');
stageCanvas.width = 320;
stageCanvas.height = 240;

// This is used to define all available backdrops with their colors and features
const BACKDROPS = {
  Space: { color: '#0a0a2e', stars: true, ground: null },
  Ocean: { color: '#0a2a4a', stars: false, ground: '#1a5a3a' },
  Forest: { color: '#0a1a0a', stars: false, ground: '#1a3a0a' },
  City: { color: '#1a1a2e', stars: true, ground: '#2a2a3a' },
  Sunset: { color: '#2a0a0a', stars: false, ground: '#4a1a0a' },
};

let currentBackdrop = 'Space';

// This is a helper to brighten a color by adding a value to rgb components
function shiftCol(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return '#' + [((n >> 16) & 255) + a, ((n >> 8) & 255) + a, (n & 255) + a].map(v => Math.min(255, v).toString(16).padStart(2, '0')).join('');
}

// This is used draw the current backdrop on the stage
function drawBackdrop() {
  const bd = BACKDROPS[currentBackdrop];
  const g = ctx.createLinearGradient(0, 0, 0, 240);
  g.addColorStop(0, bd.color);
  g.addColorStop(1, shiftCol(bd.color, 18));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 320, 240);
  
  if (bd.stars) {
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc((i * 137.5) % 320, (i * 97.3) % 155, i % 3 === 0 ? 1.1 : 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  if (bd.ground) {
    const gg = ctx.createLinearGradient(0, 172, 0, 240);
    gg.addColorStop(0, bd.ground + '88');
    gg.addColorStop(1, bd.ground);
    ctx.fillStyle = gg;
    ctx.fillRect(0, 175, 320, 65);
  }
  
  // This is for a unique cityscape backdrop
  if (currentBackdrop === 'City') {
    ctx.fillStyle = '#12122a';
    [[20, 140, 30, 60], [60, 120, 20, 80], [90, 150, 25, 50], [130, 110, 35, 90], [175, 130, 28, 70], [215, 145, 22, 55], [245, 118, 30, 82], [280, 135, 30, 65]].forEach(([x, y, w, h]) => ctx.fillRect(x, y, w, h));
    ctx.fillStyle = 'rgba(255,220,100,0.5)';
    [[20, 140, 30, 60], [60, 120, 20, 80], [90, 150, 25, 50], [130, 110, 35, 90], [175, 130, 28, 70], [215, 145, 22, 55], [245, 118, 30, 82], [280, 135, 30, 65]].forEach(([x, y, w, h]) => {
      for (let wy = y + 5; wy < y + h - 5; wy += 11) {
        for (let wx = x + 4; wx < x + w - 4; wx += 7) {
          if (Math.sin(wx * wy) > 0) ctx.fillRect(wx, wy, 4, 5);
        }
      }
    });
  }
  
  // draw trees if forest backdrop
  if (currentBackdrop === 'Forest') {
    [[30, 160], [70, 150], [110, 165], [160, 145], [200, 158], [250, 152], [290, 162]].forEach(([tx, ty]) => {
      ctx.fillStyle = '#0f2a0f';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - 18, ty + 40);
      ctx.lineTo(tx + 18, ty + 40);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx, ty - 20);
      ctx.lineTo(tx - 14, ty + 15);
      ctx.lineTo(tx + 14, ty + 15);
      ctx.closePath();
      ctx.fill();
    });
  }
  
  // This draws the sunset backdrop
  if (currentBackdrop === 'Sunset') {
    const sg = ctx.createRadialGradient(160, 120, 0, 160, 120, 80);
    sg.addColorStop(0, 'rgba(255,200,50,0.28)');
    sg.addColorStop(1, 'rgba(255,100,50,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, 320, 240);
    ctx.fillStyle = '#ff9020';
    ctx.beginPath();
    ctx.arc(160, 130, 28, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // This draws subtle grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 320; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 240);
    ctx.stroke();
  }
  for (let y = 0; y < 240; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(320, y);
    ctx.stroke();
  }
  
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(160, 0);
  ctx.lineTo(160, 240);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.lineTo(320, 120);
  ctx.stroke();
}

// This allows the change of the active backdrop
function switchBackdrop(name) {
  currentBackdrop = name;
  document.getElementById('backgroundName').textContent = name;
  document.querySelectorAll('.background-chip').forEach(c => c.style.border = '2px solid ' + (c.dataset.background === name ? 'white' : 'transparent'));
}

// build the backdrop selection ui chips
function buildBackgroundUI() {
  const list = document.getElementById('backgroundList');
  list.innerHTML = '';
  const cols = { Space: '#0a0a2e', Ocean: '#0a2a4a', Forest: '#0a1a0a', City: '#1a1a2e', Sunset: '#2a0a0a' };
  Object.entries(cols).forEach(([n, c]) => {
    const chip = document.createElement('div');
    chip.className = 'background-chip';
    chip.dataset.background = n;
    chip.title = n;
    chip.style.background = c;
    chip.style.border = '2px solid ' + (n === currentBackdrop ? 'white' : 'transparent');
    chip.addEventListener('click', () => switchBackdrop(n));
    list.appendChild(chip);
  });
}

// This defines available emoji for sprites
const SPRITE_EMOJIS = ['1'];
let spriteInstances = [], activeSpriteId = null;

// This creates a new sprite data object
function createSpriteData(name, emoji, x, y) {
  return { id: 'sp_' + (nextId++), name, emoji, x, y, dir: 90, size: 100, colorShift: 0, speech: '', stacks: [], visible: true };
}

// This keeps the sprite inside the stage boundaries
function clampSprite(sp) {
  sp.x = Math.max(10, Math.min(310, sp.x));
  sp.y = Math.max(10, Math.min(230, sp.y));
}

// This checks to see if the sprite touches any stage edge
// This is useful for the sensing blocks
function isTouchingEdge(sp) {
  const r = (sp.size / 100) * 18;
  return sp.x - r < 0 || sp.x + r > 320 || sp.y - r < 0 || sp.y + r > 240;
}

// This selects which sprite is active in the workspace
function selectSprite(id) {
  if (activeSpriteId) {
    const old = spriteInstances.find(s => s.id === activeSpriteId);
    if (old) old.stacks = [...stacks];
  }
  activeSpriteId = id;
  const sp = spriteInstances.find(s => s.id === id);
  if (!sp) return;
  workspaceCanvas.querySelectorAll('.block-stack').forEach(el => el.remove());
  stacks = [];
  sp.stacks.forEach(sd => {
    sd.el.style.left = sd.x + 'px';
    sd.el.style.top = sd.y + 'px';
    workspaceCanvas.appendChild(sd.el);
    stacks.push(sd);
    sd.blocks.forEach(bd => attachBlockListeners(bd.el, sd));
  });
  updateSpriteUI();
  syncPosInputs();
  updateStatus();
  updateScriptViewer();
}

// This allows the removeal of a sprite
// You have to keep at least one)
function deleteSprite(id) {
  if (spriteInstances.length <= 1) return;
  const sp = spriteInstances.find(s => s.id === id);
  if (!sp) return;
  sp.stacks.forEach(sd => sd.el.remove());
  spriteInstances = spriteInstances.filter(s => s.id !== id);
  if (activeSpriteId === id) {
    stacks = [];
    workspaceCanvas.querySelectorAll('.block-stack').forEach(el => el.remove());
    activeSpriteId = null;
    selectSprite(spriteInstances[0].id);
  } else {
    updateSpriteUI();
  }
}

// This update the sidebar sprite list if sprites are added
function updateSpriteUI() {
  const list = document.getElementById('spriteList');
  list.innerHTML = '';
  spriteInstances.forEach(sp => {
    const card = document.createElement('div');
    card.className = 'sprite-card' + (sp.id === activeSpriteId ? ' active' : '');
    const canDel = spriteInstances.length > 1;
    card.innerHTML = `<div style="flex:1;min-width:0"><div class="sprite-name">${sp.name}</div><div class="sprite-coords" id="coords_${sp.id}">x:0 y:0</div></div>${canDel ? `<button class="sprite-delete-button" data-id="${sp.id}">x</button>` : ''}`;
    card.addEventListener('click', e => { if (e.target.classList.contains('sprite-delete-button')) return; selectSprite(sp.id); });
    list.appendChild(card);
  });
  list.querySelectorAll('.sprite-delete-button').forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); deleteSprite(btn.dataset.id); }));
}

// This copy all scripts from one active sprite to another sprite
function copyScriptsTo(targetId) {
  const src = spriteInstances.find(s => s.id === activeSpriteId);
  const tgt = spriteInstances.find(s => s.id === targetId);
  if (!src || !tgt) return;
  const srcStacks = src.id === activeSpriteId ? stacks : src.stacks;
  srcStacks.forEach(stack => {
    const sid = nextId++;
    const nEl = makeStackEl(stack.x + 20, stack.y + 20, sid);
    const nBlocks = [];
    stack.blocks.forEach(bd => {
      const bid = nextId++;
      const bEl = cloneBlock(bd.el);
      bEl.dataset.blockId = bid;
      nEl.appendChild(bEl);
      const nbd = { id: bid, type: bd.type, category: bd.category, params: { ...bd.params }, el: bEl };
      nBlocks.push(nbd);
    });
    styleStack(nEl);
    const nd = { id: sid, blocks: nBlocks, x: stack.x + 20, y: stack.y + 20, el: nEl };
    tgt.stacks.push(nd);
    nBlocks.forEach(bd => attachBlockListeners(bd.el, nd));
  });
  updateScriptViewer();
}

// This syncs the position inputs with the current sprite
function syncPosInputs() {
  const sp = spriteInstances.find(s => s.id === activeSpriteId);
  if (!sp) return;
  document.getElementById('spritePosX').value = Math.round(sp.x - 160);
  document.getElementById('spritePosY').value = Math.round(120 - sp.y);
}

// This allows the sprite to have a set position from x and y input values
document.getElementById('spritePosButton').addEventListener('click', () => {
  const sp = spriteInstances.find(s => s.id === activeSpriteId);
  if (!sp) return;
  const x = parseFloat(document.getElementById('spritePosX').value) || 0;
  const y = parseFloat(document.getElementById('spritePosY').value) || 0;
  sp.x = 160 + x;
  sp.y = 120 - y;
  clampSprite(sp);
  syncPosInputs();
});

// This allows the set button to move the sprite to a specific site
['spritePosX', 'spritePosY'].forEach(id => {
  document.getElementById(id).addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('spritePosButton').click();
  });
});

// This is for adding a new sprite
document.getElementById('addSpriteButton').addEventListener('click', () => {
  const sp = createSpriteData(`Sprite${spriteInstances.length + 1}`, SPRITE_EMOJIS[0], 160 + Math.random() * 80 - 40, 120 + Math.random() * 50 - 25);
  spriteInstances.push(sp);
  selectSprite(sp.id);
});

// This is the global variables storage
let variables = {};

// This sets the variables value
function setVar(n, v) {
  variables[n] = parseFloat(v) || 0;
  updateVariablesUI();
}

// This allows the variable to change via delta
function changeVar(n, d) {
  variables[n] = (variables[n] || 0) + (parseFloat(d) || 0);
  updateVariablesUI();
}

// This gets the variables value
function getVar(n) {
  return variables[n] || 0;
}

// This updates the variable on the display panel
function updateVariablesUI() {
  const list = document.getElementById('variablesList');
  list.innerHTML = '';
  Object.entries(variables).forEach(([n, v]) => {
    const row = document.createElement('div');
    row.className = 'variables-row';
    const pct = Math.min(100, Math.abs(v) / 100 * 100);
    row.innerHTML = `<span class="variables-name">${n}</span><span class="variables-val">${Math.round(v * 10) / 10}</span><div class="variables-bar"><div class="variables-bar-fill" style="width:${pct}%"></div></div>`;
    list.appendChild(row);
  });
}



// evaluate conditional blocks for if statements
function evalIfCond(bd) {
  const p = {};
  bd.el.querySelectorAll('input,select').forEach((i, n) => p[`p${n}`] = i.value);
  switch (bd.type) {
    case 'if_var_gt': { const num = parseFloat(getVar(p.p0)); return (isNaN(num) ? getVar(p.p0) : num) > parseFloat(p.p1 || 0); }
    case 'if_var_lt': { const num = parseFloat(getVar(p.p0)); return (isNaN(num) ? getVar(p.p0) : num) < parseFloat(p.p1 || 0); }
    case 'if_var_eq': { const num = parseFloat(getVar(p.p0)); return (isNaN(num) ? getVar(p.p0) : num) == parseFloat(p.p1 || 0); }
    case 'if_touching': return isTouchingEdge(currentSp);
    case 'if_not_touching': return !isTouchingEdge(currentSp);
    default: return true;
  }
}

let currentSp = null;

// This draws a single sprite on stage
function drawSpriteShape(sp) {
  if (!sp.visible) return;
  ctx.save();
  ctx.translate(sp.x, sp.y);
  ctx.rotate((sp.dir - 90) * Math.PI / 180);
  const s = sp.size / 100;
  ctx.scale(s, s);
  if (sp.colorShift) ctx.filter = `hue-rotate(${sp.colorShift}deg) saturate(1.6)`;
  ctx.fillStyle = '#ff9e3d';
  ctx.beginPath();
  ctx.ellipse(0, 4, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(0, -10, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9e3d';
  ctx.beginPath();
  ctx.moveTo(-10, -18);
  ctx.lineTo(-15, -28);
  ctx.lineTo(-4, -20);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, -18);
  ctx.lineTo(15, -28);
  ctx.lineTo(4, -20);
  ctx.fill();
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.arc(-4, -10, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(4, -10, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.filter = 'none';
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -20);
  ctx.stroke();
  ctx.restore();
  
  if (sp.speech) {
    ctx.save();
    ctx.font = 'bold 9px Nunito,sans-serif';
    const tw = ctx.measureText(sp.speech).width;
    const bx = Math.min(sp.x + 16, 304 - tw);
    const by = Math.max(sp.y - 36, 4);
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.roundRect(bx, by, tw + 7, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#1a1a2e';
    ctx.fillText(sp.speech, bx + 3.5, by + 13);
    ctx.restore();
  }
  
  const el = document.getElementById(`coords_${sp.id}`);
  if (el) el.textContent = `x:${Math.round(sp.x - 160)} y:${Math.round(120 - sp.y)}`;
}

// draw the entire stage with backdrop, variables, and sprites
function drawStage() {
  ctx.clearRect(0, 0, 320, 240);
  drawBackdrop();
  let vi = 0;
  Object.entries(variables).forEach(([n, v]) => {
    ctx.fillStyle = 'rgba(10,10,24,0.82)';
    ctx.beginPath();
    ctx.roundRect(3, 3 + vi * 19, 80, 15, 3);
    ctx.fill();
    ctx.fillStyle = '#e8a020';
    ctx.font = 'bold 9px Space Mono,monospace';
    ctx.fillText(`${n}:${Math.round(v * 10) / 10}`, 6, 13 + vi * 19);
    vi++;
  });
  spriteInstances.forEach(sp => drawSpriteShape(sp));
}

// pseudocode generation mapping
const CODE_Pseudocode = {
  when_flag_clicked: () => `when flag clicked:`,
  when_key_pressed: p => `when [${p.p0}] pressed:`,
  move_steps: p => `  move ${p.p0} steps`,
  turn_right: p => `  turn right ${p.p0}°`,
  turn_left: p => `  turn left ${p.p0}°`,
  goto_xy: p => `  go to x:${p.p0} y:${p.p1}`,
  glide_to: p => `  glide ${p.p0}s to x:${p.p1} y:${p.p2}`,
  bounce: () => `  bounce if on edge`,
  set_x: p => `  x = ${p.p0}`,
  set_y: p => `  y = ${p.p0}`,
  say: p => `  say "${p.p0}"`,
  say_for: p => `  say "${p.p0}" for ${p.p1}s`,
  switch_backdrop: p => `  backdrop = ${p.p0}`,
  set_size: p => `  size = ${p.p0}%`,
  change_color: p => `  color += ${p.p0}`,
  show: () => `  show`,
  hide: () => `  hide`,
  if_touching: () => `  if touching edge:`,
  if_not_touching: () => `  if not touching edge:`,
  wait: p => `  wait ${p.p0}s`,
  repeat: p => `  repeat ${p.p0}:`,
  forever: () => `  forever:`,
  if_var_gt: p => `  if ${p.p0} > ${p.p1}:`,
  if_var_lt: p => `  if ${p.p0} < ${p.p1}:`,
  if_var_eq: p => `  if ${p.p0} = ${p.p1}:`,
  else_block: () => `  else:`,
  stop: () => `  stop all`,
  set_var: p => `  ${p.p0} = ${p.p1}`,
  change_var: p => `  ${p.p0} += ${p.p1}`,
  add: p => `  (${p.p0} + ${p.p1})`,
  random: p => `  rand(${p.p0} to ${p.p1})`,
};

// javascript generation mapping
const CODE_JavaScript = {
  when_flag_clicked: () => `onFlag(async (sp) => {`,
  when_key_pressed: p => `onKey("${p.p0}", async (sp) => {`,
  move_steps: p => `  sp.move(${p.p0});`,
  turn_right: p => `  sp.dir += ${p.p0};`,
  turn_left: p => `  sp.dir -= ${p.p0};`,
  goto_xy: p => `  sp.goto(${p.p0}, ${p.p1});`,
  glide_to: p => `  await sp.glideTo(${p.p0}, ${p.p1}, ${p.p2});`,
  bounce: () => `  sp.bounceEdge();`,
  set_x: p => `  sp.x = ${p.p0};`,
  set_y: p => `  sp.y = ${p.p0};`,
  say: p => `  sp.say("${p.p0}");`,
  say_for: p => `  await sp.sayFor("${p.p0}", ${p.p1});`,
  switch_backdrop: p => `  stage.setBackdrop("${p.p0}");`,
  set_size: p => `  sp.size = ${p.p0};`,
  change_color: p => `  sp.color += ${p.p0};`,
  show: () => `  sp.visible = true;`,
  hide: () => `  sp.visible = false;`,
  if_touching: () => `  if (sp.touchingEdge()) {`,
  if_not_touching: () => `  if (!sp.touchingEdge()) {`,
  wait: p => `  await wait(${p.p0});`,
  repeat: p => `  for (let _i=0; _i<${p.p0}; _i++) {`,
  forever: () => `  while (true) {`,
  if_var_gt: p => `  if (vars["${p.p0}"] > ${p.p1}) {`,
  if_var_lt: p => `  if (vars["${p.p0}"] < ${p.p1}) {`,
  if_var_eq: p => `  if (vars["${p.p0}"] == ${p.p1}) {`,
  else_block: () => `  } else {`,
  stop: () => `  throw "stop";`,
  set_var: p => `  vars["${p.p0}"] = ${p.p1};`,
  change_var: p => `  vars["${p.p0}"] += ${p.p1};`,
  add: p => `  (${p.p0} + ${p.p1})`,
  random: p => `  randInt(${p.p0}, ${p.p1})`,
};

// python generation mapping
const CODE_Python = {
  when_flag_clicked: () => `def on_flag(sp):`,
  when_key_pressed: p => `def on_key_${p.p0}(sp):`,
  move_steps: p => `    sp.move(${p.p0})`,
  turn_right: p => `    sp.dir += ${p.p0}`,
  turn_left: p => `    sp.dir -= ${p.p0}`,
  goto_xy: p => `    sp.goto(${p.p0}, ${p.p1})`,
  glide_to: p => `    await sp.glide_to(${p.p0}, ${p.p1}, ${p.p2})`,
  bounce: () => `    sp.bounce_edge()`,
  set_x: p => `    sp.x = ${p.p0}`,
  set_y: p => `    sp.y = ${p.p0}`,
  say: p => `    sp.say("${p.p0}")`,
  say_for: p => `    await sp.say_for("${p.p0}", ${p.p1})`,
  switch_backdrop: p => `    stage.backdrop = "${p.p0}"`,
  set_size: p => `    sp.size = ${p.p0}`,
  change_color: p => `    sp.color += ${p.p0}`,
  show: () => `    sp.show()`,
  hide: () => `    sp.hide()`,
  if_touching: () => `    if sp.touching_edge():`,
  if_not_touching: () => `    if not sp.touching_edge():`,
  wait: p => `    await asyncio.sleep(${p.p0})`,
  repeat: p => `    for _i in range(${p.p0}):`,
  forever: () => `    while True:`,
  if_var_gt: p => `    if vars["${p.p0}"] > ${p.p1}:`,
  if_var_lt: p => `    if vars["${p.p0}"] < ${p.p1}:`,
  if_var_eq: p => `    if vars["${p.p0}"] == ${p.p1}:`,
  else_block: () => `    else:`,
  stop: () => `    raise StopAll()`,
  set_var: p => `    vars["${p.p0}"] = ${p.p1}`,
  change_var: p => `    vars["${p.p0}"] += ${p.p1}`,
  add: p => `    (${p.p0} + ${p.p1})`,
  random: p => `    random.randint(${p.p0}, ${p.p1})`,
};

// get current code map based on selected language
function getCodeMap() {
  return codeLang === 'js' ? CODE_JavaScript : codeLang === 'py' ? CODE_Python : CODE_Pseudocode;
}

// convert a block to code string
function blockToCode(bd) {
  const map = getCodeMap();
  const fn = map[bd.type];
  if (!fn) return `  // ${bd.type}`;
  const p = {};
  bd.el.querySelectorAll('input,select').forEach((i, n) => p[`p${n}`] = i.value);
  return fn(p);
}

// hat block types that can start a stack
const HAT_TYPES_SET = new Set(['when_flag_clicked', 'when_key_pressed']);

// validate a stack for logical errors
function validateStack(stack) {
  const blocks = stack.blocks;
  if (!blocks.length) return null;
  const firstType = blocks[0].type;
  const isHat = HAT_TYPES_SET.has(firstType);
  
  if (!isHat) {
    const actionTypes = new Set(['move_steps','turn_right','turn_left','goto_xy','glide_to','set_x','set_y','say','say_for','switch_backdrop','set_size','change_color','show','hide','wait','repeat','forever','if_var_gt','if_var_lt','if_var_eq','if_touching','if_not_touching','else_block','stop','set_var','change_var']);
    if (blocks.some(b => actionTypes.has(b.type))) {
      return { error: 'Stack has no trigger, it will never run.', suggestion: 'Add a hat block at the top (e.g. "When clicked") to start this stack.' };
    }
  }
  
  for (let i = 0; i < blocks.length - 1; i++) {
    if (blocks[i].type === 'forever') return { error: '"Forever" is not the last block, therefore blocks after will never run.', suggestion: 'Move "Forever" to the end, or delete the unreachable blocks below it.' };
    if (blocks[i].type === 'stop') return { error: '"Stop all" is not the last block therefore blocks after will never run.', suggestion: 'Move "Stop all" to the end, or delete the unreachable blocks below it.' };
  }
  
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].type === 'else_block') {
      const hasIf = blocks.slice(0, i).some(b => ['if_var_gt','if_var_lt','if_var_eq','if_touching','if_not_touching'].includes(b.type));
      if (!hasIf) return { error: '"Else" has no matching "If" block above it.', suggestion: 'Place an "If" block before this "Else", or remove the "Else" if not needed.' };
    }
  }
  
  for (let i = 1; i < blocks.length; i++) {
    if (HAT_TYPES_SET.has(blocks[i].type)) return { error: `Trigger block is not at the top of the stack.`, suggestion: 'Trigger blocks must always be first. Right-click and split the stack, then move it to the top.' };
  }
  
  return null;
}

// create popup for stack error messages
const errorPopup = document.createElement('div');
errorPopup.id = 'stackerrorPopup';
errorPopup.className = 'stack-error-popup';
errorPopup.innerHTML = '<div class="separate-error-title"><span id="errorPopupMessage"></span></div><div class="separate-error-suggestion"><span id="errorPopupSuggestion"></span></div>';
errorPopup.style.display = 'none';
document.body.appendChild(errorPopup);

document.addEventListener('click', () => { errorPopup.style.display = 'none'; });

// update error indicators on all stacks
function updateStackErrors() {
  document.querySelectorAll('.stack-error-icon').forEach(e => e.remove());
  stacks.forEach(stack => {
    stack.el.style.outline = '';
    stack.el.style.outlineOffset = '';
    const result = validateStack(stack);
    if (!result) return;
    stack.el.style.outline = '2px solid rgba(255,68,68,0.7)';
    stack.el.style.outlineOffset = '2px';
    const icon = document.createElement('div');
    icon.className = 'stack-error-icon';
    icon.textContent = '!';
    icon.title = result.error;
    icon.style.left = (stack.x + stack.el.offsetWidth + 6) + 'px';
    icon.style.top = stack.y + 'px';
    icon.addEventListener('mouseenter', () => {
      document.getElementById('errorPopupMessage').textContent = result.error;
      document.getElementById('errorPopupSuggestion').textContent = result.suggestion;
      const r = icon.getBoundingClientRect();
      let left = r.right + 8;
      if (left + 265 > window.innerWidth) left = r.left - 273;
      errorPopup.style.left = left + 'px';
      errorPopup.style.top = Math.min(r.top, window.innerHeight - 120) + 'px';
      errorPopup.style.display = 'block';
    });
    icon.addEventListener('mouseleave', () => { errorPopup.style.display = 'none'; });
    workspaceCanvas.appendChild(icon);
  });
}

// update the script code viewer
function updateScriptViewer() {
  const lines = spriteInstances.map(sp => {
    const spStacks = sp.id === activeSpriteId ? stacks : sp.stacks;
    const hdr = ` ${sp.name} `;
    if (!spStacks.length) return hdr + '\n (no scripts)\n';
    return hdr + '\n' + spStacks.map(s => s.blocks.map(bd => blockToCode(bd)).join('\n')).join('\n\n') + '\n';
  }).join('\n');
  scriptCodeEl.textContent = lines || 'No scripts';
  updateStackErrors();
}

// tooltip timer for showing code on block hover
let tooltipTimer = null;

function showTooltip(blockEl, bd) {
  clearTimeout(tooltipTimer);
  tooltipTimer = setTimeout(() => {
    const sv = codeLang;
    const lines = ['pseudo', 'js', 'py'].map(l => {
      codeLang = l;
      const p = {};
      bd.el.querySelectorAll('input,select').forEach((i, n) => p[`p${n}`] = i.value);
      const map = getCodeMap();
      const fn = map[bd.type];
      return `[${l}] ` + (fn ? fn(p) : `// ${bd.type}`);
    });
    codeLang = sv;
    tooltipCode.textContent = lines.join('\n');
    const r = blockEl.getBoundingClientRect();
    let tx = r.right + 10, ty = r.top;
    if (tx + 310 > window.innerWidth) tx = r.left - 315;
    if (ty + 100 > window.innerHeight) ty = window.innerHeight - 110;
    codeTooltip.style.left = tx + 'px';
    codeTooltip.style.top = ty + 'px';
    codeTooltip.classList.add('visible');
  }, 300);
}

function hideTooltip() {
  clearTimeout(tooltipTimer);
  codeTooltip.classList.remove('visible');
}

// stacks array and id counter
let stacks = [], nextId = 1;

// read parameters from block inputs
function readParams(el) {
  const p = {};
  el.querySelectorAll('input,select').forEach((i, n) => p[`p${n}`] = i.value);
  return p;
}

// clone a block element
function cloneBlock(src) {
  const c = src.cloneNode(true);
  c.style.margin = '0';
  c.style.position = '';
  return c;
}

// style stack container with proper border radius
function styleStack(el) {
  const bs = Array.from(el.querySelectorAll(':scope>.block'));
  bs.forEach(b => { b.style.borderRadius = '0'; });
  if (!bs.length) return;
  if (bs.length === 1) {
    bs[0].style.borderRadius = '6px';
    return;
  }
  bs[0].style.borderTopLeftRadius = '6px';
  bs[0].style.borderTopRightRadius = '6px';
  bs[bs.length - 1].style.borderBottomLeftRadius = '6px';
  bs[bs.length - 1].style.borderBottomRightRadius = '6px';
}

// create stack container element
function makeStackEl(x, y, id) {
  const el = document.createElement('div');
  el.className = 'block-stack';
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.dataset.stackId = id;
  return el;
}

// create new stack from palette block
function createStack(pb, x, y) {
  const sid = nextId++, bid = nextId++;
  const bEl = cloneBlock(pb);
  bEl.dataset.blockId = bid;
  const sEl = makeStackEl(x, y, sid);
  sEl.appendChild(bEl);
  styleStack(sEl);
  workspaceCanvas.appendChild(sEl);
  const sd = { id: sid, blocks: [{ id: bid, type: pb.dataset.type, category: pb.dataset.category, params: readParams(pb), el: bEl }], x, y, el: sEl };
  stacks.push(sd);
  attachBlockListeners(bEl, sd);
  updateStatus();
  updateScriptViewer();
  return sd;
}

// append block to stack bottom
function appendBlock(stack, pb) {
  const bid = nextId++;
  const bEl = cloneBlock(pb);
  bEl.dataset.blockId = bid;
  stack.el.appendChild(bEl);
  const bd = { id: bid, type: pb.dataset.type, category: pb.dataset.category, params: readParams(pb), el: bEl };
  stack.blocks.push(bd);
  styleStack(stack.el);
  attachBlockListeners(bEl, stack);
  updateStatus();
  updateScriptViewer();
}

// insert block at specific position in stack
function insertBlockAt(stack, pb, idx) {
  const bid = nextId++;
  const bEl = cloneBlock(pb);
  bEl.dataset.blockId = bid;
  const bd = { id: bid, type: pb.dataset.type, category: pb.dataset.category, params: readParams(pb), el: bEl };
  stack.blocks.splice(idx, 0, bd);
  stack.el.insertBefore(bEl, stack.el.children[idx] || null);
  styleStack(stack.el);
  attachBlockListeners(bEl, stack);
  updateStatus();
  updateScriptViewer();
}

// split stack at index, creating new stack from tail
function splitAt(stack, idx, nx, ny) {
  if (idx === 0) return null;
  const sid = nextId++;
  const tail = stack.blocks.splice(idx);
  const nEl = makeStackEl(nx, ny, sid);
  tail.forEach(bd => {
    stack.el.removeChild(bd.el);
    nEl.appendChild(bd.el);
  });
  styleStack(stack.el);
  styleStack(nEl);
  workspaceCanvas.appendChild(nEl);
  const nd = { id: sid, blocks: tail, x: nx, y: ny, el: nEl };
  stacks.push(nd);
  tail.forEach(bd => attachBlockListeners(bd.el, nd));
  if (!stack.blocks.length) {
    stack.el.remove();
    stacks = stacks.filter(s => s.id !== stack.id);
  }
  updateStatus();
  updateScriptViewer();
  return nd;
}

// merge source stack to bottom of destination
function mergeBottom(dst, src) {
  src.blocks.forEach(bd => {
    dst.blocks.push(bd);
    dst.el.appendChild(bd.el);
    attachBlockListeners(bd.el, dst);
  });
  src.el.remove();
  stacks = stacks.filter(s => s.id !== src.id);
  styleStack(dst.el);
  updateStatus();
  updateScriptViewer();
}

// merge source stack at specific position
function mergeAt(dst, src, idx) {
  src.blocks.forEach((bd, i) => {
    dst.blocks.splice(idx + i, 0, bd);
    dst.el.insertBefore(bd.el, dst.el.children[idx + i] || null);
    attachBlockListeners(bd.el, dst);
  });
  src.el.remove();
  stacks = stacks.filter(s => s.id !== src.id);
  styleStack(dst.el);
  updateStatus();
  updateScriptViewer();
}

// delete a single block
function deleteBlock(stack, bd) {
  const i = stack.blocks.indexOf(bd);
  if (i === -1) return;
  stack.blocks.splice(i, 1);
  bd.el.remove();
  if (!stack.blocks.length) {
    stack.el.remove();
    stacks = stacks.filter(s => s.id !== stack.id);
  } else {
    styleStack(stack.el);
  }
  updateStatus();
  updateScriptViewer();
}

// delete entire stack
function deleteStack(stack) {
  stack.el.remove();
  stacks = stacks.filter(s => s.id !== stack.id);
  updateStatus();
  updateScriptViewer();
}

// duplicate a stack
function duplicateStack(stack) {
  const sid = nextId++;
  const nEl = makeStackEl(stack.x + 28, stack.y + 28, sid);
  const nBlocks = [];
  stack.blocks.forEach(bd => {
    const bid = nextId++;
    const bEl = cloneBlock(bd.el);
    bEl.dataset.blockId = bid;
    nEl.appendChild(bEl);
    const nbd = { id: bid, type: bd.type, category: bd.category, params: { ...bd.params }, el: bEl };
    nBlocks.push(nbd);
  });
  styleStack(nEl);
  workspaceCanvas.appendChild(nEl);
  const nd = { id: sid, blocks: nBlocks, x: stack.x + 28, y: stack.y + 28, el: nEl };
  stacks.push(nd);
  nBlocks.forEach(bd => attachBlockListeners(bd.el, nd));
  updateStatus();
  updateScriptViewer();
  return nd;
}

// execution engine variables
let running = false, stopRequested = false;

function waitMs(ms) { return new Promise(r => setTimeout(r, ms)); }
function waitSecs(s) { return waitMs(s * 1000); }

function highlight(el) {
  document.querySelectorAll('.block.executing').forEach(b => b.classList.remove('executing'));
  if (el) el.classList.add('executing');
}

// execute a single block
async function executeBlock(bd, sp) {
  if (stopRequested) throw 'stopped';
  highlight(bd.el);
  currentSp = sp;
  const p = {};
  bd.el.querySelectorAll('input,select').forEach((inp, i) => p[`p${i}`] = inp.value);
  switch (bd.type) {
    case 'move_steps': { const st = parseFloat(p.p0) || 0, rad = (sp.dir - 90) * Math.PI / 180; sp.x += Math.cos(rad) * st; sp.y += Math.sin(rad) * st; clampSprite(sp); break; }
    case 'turn_right': sp.dir = (sp.dir + parseFloat(p.p0 || 0)) % 360; break;
    case 'turn_left': sp.dir = ((sp.dir - parseFloat(p.p0 || 0)) % 360 + 360) % 360; break;
    case 'goto_xy': sp.x = 160 + parseFloat(p.p0 || 0); sp.y = 120 - parseFloat(p.p1 || 0); clampSprite(sp); break;
    case 'glide_to': {
      const dur = (parseFloat(p.p0) || 1) * 1000, tx = 160 + parseFloat(p.p1 || 0), ty = 120 - parseFloat(p.p2 || 0);
      const sx = sp.x, sy = sp.y, start = Date.now();
      while (!stopRequested) {
        const t = Math.min(1, (Date.now() - start) / dur);
        sp.x = sx + (tx - sx) * t;
        sp.y = sy + (ty - sy) * t;
        drawStage();
        if (t >= 1) break;
        await waitMs(16);
      }
      clampSprite(sp);
      break;
    }
    case 'bounce': if (sp.x <= 12 || sp.x >= 308) sp.dir = (180 - sp.dir + 360) % 360; if (sp.y <= 12 || sp.y >= 228) sp.dir = (-sp.dir + 360) % 360; clampSprite(sp); break;
    case 'set_x': sp.x = 160 + parseFloat(p.p0 || 0); clampSprite(sp); break;
    case 'set_y': sp.y = 120 - parseFloat(p.p0 || 0); clampSprite(sp); break;
    case 'say': sp.speech = p.p0 || ''; break;
    case 'say_for': sp.speech = p.p0 || ''; drawStage(); await waitSecs(parseFloat(p.p1) || 1); sp.speech = ''; break;
    case 'switch_backdrop': switchBackdrop(p.p0); break;
    case 'set_size': sp.size = parseFloat(p.p0) || 100; break;
    case 'change_color': sp.colorShift = (sp.colorShift + parseFloat(p.p0 || 0)) % 360; break;
    case 'show': sp.visible = true; break;
    case 'hide': sp.visible = false; break;
    case 'wait': await waitSecs(parseFloat(p.p0) || 1); break;
    case 'set_var': setVar(p.p0, p.p1); break;
    case 'change_var': changeVar(p.p0, p.p1); break;
    case 'stop': stopRequested = true; throw 'stopped';
  }
}

const IF_COND_TYPES = new Set(['if_var_gt','if_var_lt','if_var_eq','if_touching','if_not_touching']);
const HAT_TYPES = new Set(['when_flag_clicked','when_key_pressed']);

// execute an entire stack
async function executeStack(stack, sp) {
  let i = 0;
  while (i < stack.blocks.length) {
    if (stopRequested) throw 'stopped';
    const bd = stack.blocks[i];
    if (HAT_TYPES.has(bd.type)) { i++; continue; }
    if (bd.type === 'repeat') {
      const times = parseInt(bd.el.querySelector('input')?.value || 10);
      const sub = stack.blocks.slice(i + 1);
      for (let r = 0; r < times && !stopRequested; r++) {
        for (const sb of sub) {
          if (stopRequested) throw 'stopped';
          await executeBlock(sb, sp);
          await waitMs(18);
        }
      }
      break;
    }
    if (bd.type === 'forever') {
      const sub = stack.blocks.slice(i + 1);
      while (!stopRequested) {
        for (const sb of sub) {
          if (stopRequested) throw 'stopped';
          await executeBlock(sb, sp);
        }
        await waitMs(16);
      }
      break;
    }
    if (IF_COND_TYPES.has(bd.type)) {
      const cond = evalIfCond(bd);
      let elseIdx = -1;
      for (let j = i + 1; j < stack.blocks.length; j++) { if (stack.blocks[j].type === 'else_block') { elseIdx = j; break; } }
      const bodyEnd = elseIdx > -1 ? elseIdx : stack.blocks.length;
      const body = stack.blocks.slice(i + 1, bodyEnd);
      const elseBody = elseIdx > -1 ? stack.blocks.slice(elseIdx + 1) : [];
      const toRun = cond ? body : elseBody;
      for (const sb of toRun) {
        if (stopRequested) throw 'stopped';
        highlight(sb.el);
        await executeBlock(sb, sp);
        await waitMs(20);
      }
      break;
    }
    await executeBlock(bd, sp);
    await waitMs(22);
    i++;
  }
}

// handle keyboard input for key press events
const keysDown = new Set();
const workspaceEl = document.getElementById('workspace');
workspaceEl.setAttribute('tabindex', '0');
workspaceEl.style.outline = 'none';
workspaceEl.addEventListener('mousedown', () => workspaceEl.focus());

function normaliseKey(raw) {
  if (raw === ' ') return 'space';
  if (raw === 'ArrowUp') return 'up';
  if (raw === 'ArrowDown') return 'down';
  if (raw === 'ArrowLeft') return 'left';
  if (raw === 'ArrowRight') return 'right';
  return raw.toLowerCase();
}

workspaceEl.addEventListener('keydown', e => {
  const k = normaliseKey(e.key);
  keysDown.add(k);
  if (!running) return;
  spriteInstances.forEach(sp => {
    (sp.id === activeSpriteId ? stacks : sp.stacks).forEach(stack => {
      if (stack.blocks[0]?.type === 'when_key_pressed') {
        const key = stack.blocks[0].el.querySelector('select')?.value;
        if (key && k === key.toLowerCase()) executeStack(stack, sp).catch(() => {});
      }
    });
  });
});

workspaceEl.addEventListener('keyup', e => keysDown.delete(normaliseKey(e.key)));

// run all flag-triggered stacks
async function runAll() {
  stopRequested = false;
  running = true;
  document.getElementById('runButton').classList.add('running');
  runningInd.classList.add('active');
  statusMsg.textContent = 'Running...';
  workspaceEl.focus();
  const activeSp = spriteInstances.find(s => s.id === activeSpriteId);
  if (activeSp) activeSp.stacks = [...stacks];
  const promises = [];
  spriteInstances.forEach(sp => {
    (sp.id === activeSpriteId ? stacks : sp.stacks).forEach(stack => {
      if (stack.blocks[0]?.type === 'when_flag_clicked') promises.push(executeStack(stack, sp).catch(() => {}));
    });
  });
  if (!promises.length) { statusMsg.textContent = 'Running: looking out for events'; }
  else { await Promise.all(promises); statusMsg.textContent = 'Running: looking out for events'; }
}

// stop all running scripts
function stopAll() {
  stopRequested = true;
  running = false;
  document.getElementById('runButton').classList.remove('running');
  runningInd.classList.remove('active');
  document.querySelectorAll('.block.executing').forEach(b => b.classList.remove('executing'));
  statusMsg.textContent = 'Stopped: Press ▶ to run';
}

document.getElementById('runButton').addEventListener('click', () => running ? stopAll() : runAll());
document.getElementById('stopButton').addEventListener('click', stopAll);

// drag and drop system
let drag = null;
function getWsRect() { return workspaceCanvas.getBoundingClientRect(); }

// palette block drag start
document.querySelectorAll('.category-section .block').forEach(b => {
  b.addEventListener('mousedown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    e.preventDefault();
    hideTooltip();
    const r = b.getBoundingClientRect();
    const g = cloneBlock(b);
    g.className = g.className + ' drag-ghost';
    g.style.width = b.offsetWidth + 'px';
    document.body.appendChild(g);
    drag = { type: 'palette', ghostEl: g, paletteBlock: b, ox: e.clientX - r.left, oy: e.clientY - r.top, snap: null };
    moveGhost(e);
    showTrash();
  });
  b.addEventListener('mouseenter', () => { if (drag) return; showTooltip(b, { type: b.dataset.type, el: b }); });
  b.addEventListener('mouseleave', hideTooltip);
});

// attach listeners to blocks in stacks
function attachBlockListeners(bEl, stackData) {
  bEl._stack = stackData;
  bEl.onmousedown = onBlockDown;
  bEl.oncontextmenu = onBlockCtx;
  bEl.addEventListener('mouseenter', () => { if (drag) return; const bd = bEl._stack?.blocks.find(b => b.el === bEl); if (bd) showTooltip(bEl, bd); });
  bEl.addEventListener('mouseleave', hideTooltip);
  bEl.addEventListener('input', () => updateScriptViewer());
}

// block drag start from inside stack
function onBlockDown(e) {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  hideTooltip();
  const bEl = e.currentTarget, stack = bEl._stack, idx = stack.blocks.findIndex(b => b.el === bEl);
  const r = bEl.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
  if (idx === 0) {
    const sr = stack.el.getBoundingClientRect();
    const g = stack.el.cloneNode(true);
    g.className = 'drag-ghost';
    g.style.left = sr.left + 'px';
    g.style.top = sr.top + 'px';
    g.style.width = sr.width + 'px';
    document.body.appendChild(g);
    stack.el.style.opacity = '.18';
    drag = { type: 'stack', ghostEl: g, stack, ox: e.clientX - sr.left, oy: e.clientY - sr.top, snap: null };
  } else {
    const tail = stack.blocks.slice(idx);
    const g = document.createElement('div');
    g.className = 'drag-ghost';
    tail.forEach(bd => { const c = cloneBlock(bd.el); g.appendChild(c); bd.el.style.opacity = '.18'; });
    styleStack(g);
    document.body.appendChild(g);
    drag = { type: 'split', ghostEl: g, splitFrom: { stack, fromIdx: idx }, ox, oy, snap: null };
  }
  moveGhost(e);
  showTrash();
}

function moveGhost(e) { if (!drag) return; drag.ghostEl.style.left = (e.clientX - drag.ox) + 'px'; drag.ghostEl.style.top = (e.clientY - drag.oy) + 'px'; }

document.addEventListener('mousemove', e => {
  if (resizingCode || resizingPalette) return;
  if (!drag) return;
  moveGhost(e);
  detectSnap(e);
  checkTrashHot(e);
});

document.addEventListener('mouseup', e => {
  if (resizingCode) return;
  if (!drag) return;
  const wr = getWsRect();
  const inWs = e.clientX >= wr.left && e.clientX <= wr.right && e.clientY >= wr.top && e.clientY <= wr.bottom;
  const tr = deleteZone.getBoundingClientRect();
  const onTrash = e.clientX >= tr.left && e.clientX <= tr.right && e.clientY >= tr.top && e.clientY <= tr.bottom;
  const pr = paletteWrap.getBoundingClientRect();
  const onPalette = e.clientX >= pr.left && e.clientX <= pr.right && e.clientY >= pr.top && e.clientY <= pr.bottom;
  hideTrash();
  hideSnap();
  if ((onTrash || onPalette) && drag.type !== 'palette') doTrashDrop();
  else if (drag.snap) doSnapDrop();
  else if (inWs) doFreeDrop(e, wr);
  else restoreOpacity();
  drag.ghostEl.remove();
  drag = null;
  updateStatus();
  updateScriptViewer();
});

function doTrashDrop() {
  if (drag.type === 'stack') deleteStack(drag.stack);
  else if (drag.type === 'split') {
    const { stack, fromIdx } = drag.splitFrom;
    const tail = stack.blocks.splice(fromIdx);
    tail.forEach(bd => bd.el.remove());
    if (!stack.blocks.length) { stack.el.remove(); stacks = stacks.filter(s => s.id !== stack.id); }
    else styleStack(stack.el);
  }
  updateStatus();
  updateScriptViewer();
}

function doSnapDrop() {
  const { kind, stack: tgt, idx } = drag.snap;
  if (drag.type === 'palette') { kind === 'bottom' ? appendBlock(tgt, drag.paletteBlock) : insertBlockAt(tgt, drag.paletteBlock, idx); }
  else if (drag.type === 'stack') { drag.stack.el.style.opacity = '1'; kind === 'bottom' ? mergeBottom(tgt, drag.stack) : mergeAt(tgt, drag.stack, idx); }
  else {
    const { stack: src, fromIdx } = drag.splitFrom;
    src.blocks.slice(fromIdx).forEach(bd => bd.el.style.opacity = '1');
    const ns = splitAt(src, fromIdx, tgt.x, tgt.y);
    if (ns) { kind === 'bottom' ? mergeBottom(tgt, ns) : mergeAt(tgt, ns, idx); }
  }
}

function doFreeDrop(e, wr) {
  const dx = e.clientX - wr.left - drag.ox, dy = e.clientY - wr.top - drag.oy;
  if (drag.type === 'palette') createStack(drag.paletteBlock, dx, dy);
  else if (drag.type === 'stack') { drag.stack.el.style.opacity = '1'; drag.stack.x = dx; drag.stack.y = dy; drag.stack.el.style.left = dx + 'px'; drag.stack.el.style.top = dy + 'px'; }
  else {
    const { stack: src, fromIdx } = drag.splitFrom;
    src.blocks.slice(fromIdx).forEach(bd => bd.el.style.opacity = '1');
    splitAt(src, fromIdx, dx, dy);
  }
}

function restoreOpacity() {
  if (drag.type === 'stack') drag.stack.el.style.opacity = '1';
  else if (drag.type === 'split') drag.splitFrom.stack.blocks.slice(drag.splitFrom.fromIdx).forEach(bd => bd.el.style.opacity = '1');
}

const SNAP_D = 34;

function detectSnap(e) {
  const wr = getWsRect(), gx = e.clientX - drag.ox - wr.left, gy = e.clientY - drag.oy - wr.top, gw = drag.ghostEl.offsetWidth || 160;
  let best = null, bestD = SNAP_D;
  stacks.forEach(stack => {
    if (drag.type === 'stack' && stack.id === drag.stack.id) return;
    if (drag.type === 'split' && stack.id === drag.splitFrom.stack.id) return;
    const sEl = stack.el, sw = sEl.offsetWidth, blocks = Array.from(sEl.querySelectorAll(':scope>.block'));
    const bY = stack.y + sEl.offsetHeight, d = Math.hypot(gx + 14 - (stack.x + 14), gy - bY);
    if (d < bestD) { bestD = d; best = { kind: 'bottom', stack, idx: stack.blocks.length, lx: stack.x, ly: bY - 1, lw: Math.max(sw, gw) }; }
    let cy = stack.y;
    blocks.forEach((bEl, i) => {
      cy += bEl.offsetHeight;
      if (i === blocks.length - 1) return;
      const d2 = Math.hypot(gx + 14 - (stack.x + 14), gy - cy);
      if (d2 < bestD) { bestD = d2; best = { kind: 'between', stack, idx: i + 1, lx: stack.x, ly: cy - 1, lw: Math.max(sw, gw) }; }
    });
  });
  if (best) { drag.snap = best; snapLine.style.left = best.lx + 'px'; snapLine.style.top = best.ly + 'px'; snapLine.style.width = best.lw + 'px'; snapLine.classList.add('visible'); }
  else { drag.snap = null; hideSnap(); }
}

function hideSnap() { snapLine.classList.remove('visible'); }
function showTrash() { deleteZone.classList.add('visible'); }
function hideTrash() { deleteZone.classList.remove('visible', 'hot'); }
function checkTrashHot(e) { if (!drag || drag.type === 'palette') return; const r = deleteZone.getBoundingClientRect(); deleteZone.classList.toggle('hot', e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom); }

// context menu variables
let contextTarget = null;

function buildCopyToItems(stack, bd) {
  contextMenu.querySelectorAll('.context-copy-item,.context-copy-separator').forEach(el => el.remove());
  const others = spriteInstances.filter(s => s.id !== activeSpriteId);
  const dupBtn = document.getElementById('contextDuplicate');
  dupBtn.textContent = ' Duplicate here';
  if (!others.length) return;
  const sep = document.createElement('div');
  sep.className = 'context-separator context-copy-separator';
  contextMenu.appendChild(sep);
  others.forEach(sp => {
    const stackBtn = document.createElement('div');
    stackBtn.className = 'context-item context-copy-item';
    stackBtn.textContent = ` Duplicate stack to ${sp.name}`;
    stackBtn.onclick = () => { copyScriptsTo(sp.id); contextMenu.classList.remove('visible'); };
    contextMenu.appendChild(stackBtn);
    const blockBtn = document.createElement('div');
    blockBtn.className = 'context-item context-copy-item';
    blockBtn.textContent = ` Copy block to ${sp.name}`;
    blockBtn.onclick = () => { copyBlockTo(bd, sp.id); contextMenu.classList.remove('visible'); };
    contextMenu.appendChild(blockBtn);
  });
}

function copyBlockTo(bd, targetId) {
  const tgt = spriteInstances.find(s => s.id === targetId);
  if (!tgt) return;
  const sid = nextId++;
  const nEl = makeStackEl(120, 80, sid);
  const bid = nextId++;
  const bEl = cloneBlock(bd.el);
  bEl.dataset.blockId = bid;
  nEl.appendChild(bEl);
  styleStack(nEl);
  const nbd = { id: bid, type: bd.type, category: bd.category, params: { ...bd.params }, el: bEl };
  const nd = { id: sid, blocks: [nbd], x: 120, y: 80, el: nEl };
  tgt.stacks.push(nd);
  attachBlockListeners(bEl, nd);
  updateScriptViewer();
}

function onBlockCtx(e) {
  e.preventDefault();
  e.stopPropagation();
  hideTooltip();
  const bEl = e.currentTarget, stack = bEl._stack, bd = stack.blocks.find(b => b.el === bEl);
  contextTarget = { stack, bd };
  document.getElementById('contextSplitHere').style.display = stack.blocks.indexOf(bd) > 0 ? 'flex' : 'none';
  buildCopyToItems(stack, bd);
  contextMenu.style.left = e.clientX + 'px';
  contextMenu.style.top = e.clientY + 'px';
  contextMenu.classList.add('visible');
}

document.getElementById('contextDeleteBlock').onclick = () => { if (contextTarget) { deleteBlock(contextTarget.stack, contextTarget.bd); contextMenu.classList.remove('visible'); } };
document.getElementById('contextDeleteStack').onclick = () => { if (contextTarget) { deleteStack(contextTarget.stack); contextMenu.classList.remove('visible'); } };
document.getElementById('contextSplitHere').onclick = () => { if (contextTarget) { const { stack, bd } = contextTarget; const idx = stack.blocks.indexOf(bd); if (idx > 0) splitAt(stack, idx, stack.x + stack.el.offsetWidth + 24, stack.y + idx * 37); contextMenu.classList.remove('visible'); } };
document.getElementById('contextDuplicate').onclick = () => { if (contextTarget) { duplicateStack(contextTarget.stack); contextMenu.classList.remove('visible'); } };
document.addEventListener('mousedown', e => { if (!contextMenu.contains(e.target)) contextMenu.classList.remove('visible'); });

// update status counters
function updateStatus() {
  let t = 0;
  stacks.forEach(s => t += s.blocks.length);
  blockCountEl.textContent = `Blocks: ${t}`;
  stackCountEl.textContent = `Stacks: ${stacks.length}`;
}

// start stage animation loop
function stageLoop() { drawStage(); requestAnimationFrame(stageLoop); }
requestAnimationFrame(stageLoop);

// initial setup when page loads
window.addEventListener('load', () => {
  buildBackgroundUI();
  const sp1 = createSpriteData('Sprite1', '', 160, 120);
  spriteInstances.push(sp1);
  activeSpriteId = sp1.id;
  updateSpriteUI();
});