(function () {
  'use strict';
  var PRO = document.documentElement.getAttribute('data-plano') === 'pro';
  var M = FST.missoes, C = FST.cats;
  var KEY = 'fst-v1';
  var app = document.getElementById('app');
  var BASE = (document.currentScript && document.currentScript.src || location.href).replace(/a\/app\.js.*$/, '');

  /* ---------- armazenamento local (só neste aparelho) ---------- */
  var S = { done: {}, fav: [], nome: '', ob: false, mat: {} };
  try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); if (o && typeof o === 'object') S = Object.assign(S, o); } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(id, k) { return BASE + 'img/m/' + String(id).padStart(2, '0') + '-' + k + '.jpg'; }
  function doneCount() { return Object.keys(S.done).length; }
  function isDone(id) { return !!S.done[id]; }
  function isFav(id) { return S.fav.indexOf(id) > -1; }
  function nextMission() { for (var i = 0; i < M.length; i++) if (!isDone(M[i].id)) return M[i]; return null; }
  function byId(id) { for (var i = 0; i < M.length; i++) if (M[i].id === id) return M[i]; return null; }
  function go(h) { location.hash = h; }
  function toast(t) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1800); }
  function nomeFilho() { return S.nome ? S.nome : 'seu filho'; }
  function badge(cat) { return '<span class="badge c-' + cat + '">' + C[cat].emoji + ' ' + esc(C[cat].nome) + '</span>'; }

  /* ---------- barra de abas ---------- */
  var tabs = [['inicio', '🏠', 'Início'], ['missoes', '🎯', 'Missões'], ['calendario', '📅', 'Calendário'], ['favoritos', '❤️', 'Favoritos'], ['mais', '✨', PRO ? 'Bônus' : 'Mais']];
  var tabbar = document.createElement('nav'); tabbar.className = 'tabs';
  tabbar.innerHTML = tabs.map(function (t) { return '<button data-go="#/' + t[0] + '"><span>' + t[1] + '</span>' + t[2] + '</button>'; }).join('');
  document.body.appendChild(tabbar);
  function setTab(name) { [].forEach.call(tabbar.children, function (b) { b.classList.toggle('on', b.getAttribute('data-go') === '#/' + name); }); }

  /* ---------- telas ---------- */
  function vInicio() {
    var n = doneCount(), nx = nextMission(), pct = Math.round(n / 30 * 100);
    var stars = ''; for (var i = 0; i < Math.min(n, 10); i++) stars += '★';
    var h = '<div class="brand"><img class="logo" src="' + BASE + 'a/icon-192.png" alt=""><div><b>Férias Sem Tela</b><small>' + (PRO ? 'Plano Pro ⭐' : 'Plano Básico') + '</small></div></div><main>';
    h += '<div class="hello"><h2>' + (S.nome ? 'Oi, família d' + (/[aA]$/.test(S.nome) ? 'a ' : 'o ') + esc(S.nome) + '! 👋' : 'Bem-vindos! 👋') + '</h2><p>Uma missão por dia, longe da tela e perto de quem a gente ama.</p></div>';
    h += '<div class="card prog"><div class="ring" id="ring"><span>' + n + '/30</span></div><div><h3>' + (n === 0 ? 'Vamos começar?' : n === 30 ? 'Férias completas! 🏆' : 'Mandando muito bem!') + '</h3><p>' + n + ' de 30 missões cumpridas</p><div class="stars">' + (stars || '☆☆☆') + (n > 10 ? ' +' + (n - 10) : '') + '</div></div></div>';
    if (nx) {
      h += '<div class="sec"><h3>Missão de hoje</h3></div>';
      h += '<button class="today" data-go="#/missao/' + nx.id + '"><img src="' + img(nx.id, 4) + '" alt=""><div class="ov"><span class="tag">MISSÃO ' + nx.id + ' · ' + C[nx.cat].emoji + ' ' + esc(C[nx.cat].nome) + '</span><h2>' + esc(nx.titulo) + '</h2><p>' + esc(nx.resumo) + '</p><span class="go">Começar missão →</span></div></button>';
    } else {
      h += '<div class="sec"><h3>Missão final cumprida!</h3></div><div class="card"><p>Vocês completaram as 30 missões. ' + (PRO ? 'O Certificado de Campeão está liberado!' : 'Que orgulho!') + '</p>' + (PRO ? '<br><button class="btn yel" data-go="#/certificado">🏆 Ver o certificado</button>' : '') + '</div>';
    }
    h += '<div class="sec"><h3>Atalhos</h3></div><div class="quick">' +
      '<button data-go="#/missoes"><div class="ico">🎯</div><b>Todas as missões</b><small>30 missões em 5 tipos</small></button>' +
      '<button data-go="#/calendario"><div class="ico">📅</div><b>Calendário</b><small>Veja as estrelas</small></button>' +
      '<button data-go="#/favoritos"><div class="ico">❤️</div><b>Favoritas</b><small>' + S.fav.length + ' salva' + (S.fav.length === 1 ? '' : 's') + '</small></button>' +
      '<button data-go="#/' + (PRO ? 'certificado' : 'mais') + '"><div class="ico">' + (PRO ? '🏆' : '⚙️') + '</div><b>' + (PRO ? 'Certificado' : 'Ajustes') + '</b><small>' + (PRO ? 'Com o nome dele' : 'Nome e progresso') + '</small></button>' +
      '</div></main>';
    app.innerHTML = h;
    document.getElementById('ring').style.setProperty('--p', pct);
  }

  var filtro = 'todas', gDes = 'Todos';
  function vMissoes() {
    var h = '<div class="top"><h1>🎯 As 30 missões</h1></div><main><div class="chips">';
    var cs = [['todas', 'Todas']].concat(Object.keys(C).map(function (k) { return [k, C[k].emoji + ' ' + C[k].nome]; }));
    cs.push(['pendentes', '⏳ Não feitas']);
    h += cs.map(function (c) { return '<button class="chip' + (filtro === c[0] ? ' on' : '') + '" data-filtro="' + c[0] + '">' + esc(c[1]) + '</button>'; }).join('');
    h += '</div><div class="list">';
    var lst = M.filter(function (m) { return filtro === 'todas' || m.cat === filtro || (filtro === 'pendentes' && !isDone(m.id)); });
    h += lst.map(card).join('') || '<div class="empty"><div class="e">🎉</div><p>Todas as missões deste filtro foram cumpridas!</p></div>';
    app.innerHTML = h + '</div></main>';
  }
  function card(m) {
    return '<button class="item" data-go="#/missao/' + m.id + '"><img loading="lazy" src="' + img(m.id, 4) + '" alt=""><div class="t"><span class="n">Missão ' + m.id + '</span><b>' + esc(m.titulo) + '</b><span class="meta">' + C[m.cat].emoji + ' ' + esc(C[m.cat].nome) + ' · ⏱ ' + m.tempo + ' min</span></div><span class="st">' + (isDone(m.id) ? '⭐' : '') + (isFav(m.id) ? '❤️' : '') + '</span></button>';
  }

  var timerInt = null, timerLeft = 0, timerId = 0;
  function vMissao(id) {
    var m = byId(id); if (!m) return go('#/missoes');
    var mats = S.mat[id] || [];
    var h = '<main><div class="hero"><img src="' + img(id, 4) + '" alt=""><button class="bk" data-back aria-label="Voltar">←</button><button class="fav" data-fav="' + id + '" aria-label="Salvar nos favoritos">' + (isFav(id) ? '❤️' : '🤍') + '</button></div>';
    h += '<div class="dhead">' + badge(m.cat) + '<h2>' + esc(m.titulo) + '</h2><p>' + esc(m.resumo) + '</p><div class="facts"><span>🎯 Missão ' + m.id + ' de 30</span><span>⏱ ' + m.tempo + ' min</span><span>👧 4 a 10 anos</span></div></div>';
    h += '<div class="box"><h3>🧺 Separe os materiais</h3><ul class="mat">' + m.materiais.map(function (x, i) { var on = mats.indexOf(i) > -1; return '<li><button class="' + (on ? 'on' : '') + '" data-mat="' + id + ':' + i + '"><span class="ck">' + (on ? '✓' : '') + '</span><span>' + esc(x) + '</span></button></li>'; }).join('') + '</ul><p class="muted">Toque para marcar o que já separou.</p></div>';
    if (m.seguranca) h += '<div class="box warn"><h3>⚠️ Atenção, adulto</h3><p>' + esc(m.seguranca) + '</p></div>';
    h += '<div class="sec"><h3>Passo a passo</h3></div>';
    h += m.passos.map(function (p, i) { return '<div class="step"><img loading="lazy" src="' + img(id, i + 1) + '" alt="Passo ' + (i + 1) + '"><div><span class="num">' + (i + 1) + '</span><p>' + esc(p) + '</p></div></div>'; }).join('');
    h += '<div class="box"><h3>👶 Para cada idade</h3><div class="age"><div class="a1"><b>4 a 6 anos</b>' + esc(m.menores) + '</div><div class="a2"><b>7 a 10 anos</b>' + esc(m.maiores) + '</div></div></div>';
    h += '<div class="box tip"><h3>💡 Dica</h3><p>' + esc(m.dica) + '</p></div>';
    h += '<div class="box timer"><div><h3>⏱ Cronômetro</h3><div class="clock" id="clock">' + fmt(timerId === id && timerLeft ? timerLeft : m.tempo * 60) + '</div></div><button class="btn sm" id="tbtn" data-timer="' + id + '">' + (timerId === id && timerInt ? 'Pausar' : 'Iniciar') + '</button></div>';
    h += '<div class="done-box">' + (isDone(id) ? '<div class="done-ok">⭐ Missão cumprida em ' + esc(S.done[id]) + '</div><button class="link" data-undo="' + id + '">Desmarcar missão</button>' : '<button class="btn" data-done="' + id + '">⭐ Missão cumprida!</button>') + '</div>';
    var nx = byId(id + 1);
    if (nx) h += '<div class="sec"><h3>Próxima missão</h3></div>' + card(nx);
    app.innerHTML = h + '</main>';
  }
  function fmt(s) { var mm = Math.floor(s / 60), ss = s % 60; return (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss; }
  function timer(id) {
    var m = byId(id), b = document.getElementById('tbtn');
    if (timerInt && timerId === id) { clearInterval(timerInt); timerInt = null; if (b) b.textContent = 'Continuar'; return; }
    if (timerId !== id || !timerLeft) { timerLeft = m.tempo * 60; }
    timerId = id; if (timerInt) clearInterval(timerInt);
    if (b) b.textContent = 'Pausar';
    timerInt = setInterval(function () {
      timerLeft--; var c = document.getElementById('clock'); if (c) c.textContent = fmt(Math.max(timerLeft, 0));
      if (timerLeft <= 0) { clearInterval(timerInt); timerInt = null; timerLeft = 0; try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {} toast('⏰ Tempo da missão terminou!'); var bb = document.getElementById('tbtn'); if (bb) bb.textContent = 'Iniciar'; }
    }, 1000);
  }

  function vCalendario() {
    var n = doneCount(), nx = nextMission();
    var h = '<div class="top"><h1>📅 Calendário das férias</h1></div><main><div class="card prog"><div class="ring" id="ring"><span>' + n + '</span></div><div><h3>' + n + (n === 1 ? ' estrela' : ' estrelas') + ' conquistada' + (n === 1 ? '' : 's') + '</h3><p>' + (30 - n) + ' missões para o Certificado de Campeão</p></div></div><div class="sec"><h3>Toque num dia para abrir</h3></div><div class="cal">';
    for (var i = 1; i <= 30; i++) h += '<button class="' + (isDone(i) ? 'ok' : '') + (nx && nx.id === i ? ' next' : '') + '" data-go="#/missao/' + i + '">' + (isDone(i) ? '⭐<small>' + i + '</small>' : i) + '</button>';
    h += '</div><p class="muted" style-x>⭐ = missão cumprida · contorno verde = próxima missão</p></main>';
    app.innerHTML = h.replace(' style-x', '');
    document.getElementById('ring').style.setProperty('--p', Math.round(n / 30 * 100));
  }

  function vFavoritos() {
    var f = M.filter(function (m) { return isFav(m.id); });
    var h = '<div class="top"><h1>❤️ Missões favoritas</h1></div><main>';
    h += f.length ? '<div class="list">' + f.map(card).join('') + '</div>' : '<div class="empty"><div class="e">🤍</div><p>Nenhuma favorita ainda.<br>Toque no coração de uma missão para salvar aqui e repetir quando quiser.</p><br><button class="btn" data-go="#/missoes">Ver missões</button></div>';
    app.innerHTML = h + '</main>';
  }

  function vMais() {
    var h = '<div class="top"><h1>' + (PRO ? '✨ Bônus e ajustes' : '⚙️ Mais') + '</h1></div><main>';
    if (PRO) {
      h += '<div class="sec"><h3>🎁 Seus bônus</h3></div><div class="bgrid">' + FST.bonus.map(function (b) { return '<button class="bitem" data-go="#/bonus/' + b.id + '"><span class="e">' + b.emoji + '</span><span><b>' + esc(b.titulo) + '</b><small>' + esc(b.sub) + '</small></span></button>'; }).join('') +
        '<button class="bitem" data-go="#/certificado"><span class="e">🏆</span><span><b>Certificado de Campeão</b><small>Com o nome do seu filho, para imprimir</small></span></button></div>';
    } else {
      h += '<div class="lock"><div class="e">🎁</div><h3>Bônus do Plano Pro</h3><p>Kit Dia de Chuva, Pacto da Tela, Missões com os Avós, +30 Missões Extras e o Certificado de Campeão com o nome do seu filho.</p></div>';
    }
    h += '<div class="sec"><h3>👧 Nome da criança</h3></div><div class="box field"><label for="nome">Como ela se chama?</label><input id="nome" maxlength="30" autocomplete="off" value="' + esc(S.nome) + '" placeholder="Ex.: Ana"><p class="muted">Usamos só para personalizar o app' + (PRO ? ' e o certificado' : '') + '. Fica salvo apenas neste celular.</p><br><button class="btn sm" data-salvanome>Salvar nome</button></div>';
    h += '<div class="sec"><h3>📲 Instalar como aplicativo</h3></div><div class="box howto"><p class="muted">Para abrir direto da tela inicial, sem internet:</p><ol><li><b>iPhone:</b> no Safari, toque em Compartilhar e depois em <b>“Adicionar à Tela de Início”</b>.</li><li><b>Android:</b> no Chrome, toque nos 3 pontinhos e depois em <b>“Adicionar à tela inicial”</b> ou <b>“Instalar app”</b>.</li></ol></div>';
    h += '<div class="sec"><h3>🔒 Privacidade</h3></div><div class="box"><p class="muted">Este app não tem cadastro, não pede e-mail, não usa câmera e não envia nenhuma informação. O progresso fica guardado só neste celular.</p></div>';
    h += '<div class="sec"><h3>Recomeçar</h3></div><div class="box"><p class="muted">Apaga as estrelas, os favoritos e o nome deste celular.</p><br><button class="btn ghost sm" data-reset>Zerar progresso</button></div>';
    app.innerHTML = h + '</main>';
  }

  function vBonus(bid) {
    if (!PRO) return go('#/mais');
    var b = FST.bonus.filter(function (x) { return x.id === bid; })[0]; if (!b) return go('#/mais');
    var h = '<div class="top"><button class="back" data-back aria-label="Voltar">←</button><h1>' + b.emoji + ' ' + esc(b.titulo) + '</h1></div><main><p class="muted">' + esc(b.sub) + '</p><br>';
    if (b.desenhos) {
      if (!FST.desenhos) { app.innerHTML = h + '<p class="muted">Carregando...</p></main>'; return; }
      var gs = ['Todos', 'Bichos', 'Natureza', 'Coisas'];
      h += '<div class="chips">' + gs.map(function (g) { return '<button class="chip' + (gDes === g ? ' on' : '') + '" data-gdes="' + g + '">' + g + '</button>'; }).join('') + '</div>';
      h += '<div class="dgrid">' + FST.desenhos.map(function (d, i) { if (gDes !== 'Todos' && d.g !== gDes) return ''; return '<button class="dcell" data-go="#/desenho/' + i + '">' + FST.desenhar(d, d.s.length - 1, true) + '<span>' + esc(d.n) + '</span></button>'; }).join('') + '</div>';
      app.innerHTML = h + '</main>'; return;
    }
    if (b.pacto) {
      h += '<div class="pacto"><h2>🤝 Pacto da Tela</h2><p class="sub">Combinado da família ' + esc(S.nome ? 'd' + (/[aA]$/.test(S.nome) ? 'a ' : 'o ') + S.nome : '') + '</p><ol>' + FST.pacto.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol><div class="sign"><div>Assinatura da criança</div><div>Assinatura dos pais</div></div></div><br><button class="btn noprint" data-print>🖨️ Imprimir o pacto</button><p class="muted noprint"><br>Leiam juntos, combinem o tempo de tela e assinem. Depois, colem na geladeira.</p>';
    } else {
      h += '<ol class="blist">' + b.itens.map(function (it) { return '<li><b>' + esc(it[0]) + '</b><span>' + esc(it[1]) + '</span></li>'; }).join('') + '</ol>';
    }
    app.innerHTML = h + '</main>';
  }

  function vDesenho(i) {
    if (!PRO || !FST.desenhos || !FST.desenhos[i]) return go('#/bonus/desenhos');
    var d = FST.desenhos[i];
    var dicas = ['Comece pelas formas grandes. Desenhe devagar, sem apertar o lápis.', 'Agora os detalhes: olhos, boca e o que deixa o desenho com cara de ' + d.n.toLowerCase() + '.', 'Últimos toques! Os traços em verde são os novos de cada passo.', 'Hora de colorir! Pode usar essas cores ou inventar as suas.'];
    var h = '<div class="top"><button class="back" data-back aria-label="Voltar">←</button><h1>✏️ ' + esc(d.n) + '</h1></div><main><p class="muted">Desenho ' + (i + 1) + ' de ' + FST.desenhos.length + ' · ' + esc(d.g) + '</p>';
    for (var k = 0; k < 4; k++) {
      var col = k === 3;
      h += '<div class="dstep"><div class="dsvg">' + FST.desenhar(d, col ? d.s.length - 1 : k, col) + '</div><div><span class="num">' + (k + 1) + '</span><b>' + (col ? 'Pinte!' : 'Passo ' + (k + 1)) + '</b><p>' + esc(dicas[k]) + '</p></div></div>';
    }
    h += '<div class="row" style="margin-top:16px">' + (i > 0 ? '<button class="btn ghost sm" data-go="#/desenho/' + (i - 1) + '">← Anterior</button>' : '') + (i < FST.desenhos.length - 1 ? '<button class="btn sm" data-go="#/desenho/' + (i + 1) + '">Próximo →</button>' : '') + '</div>';
    app.innerHTML = h + '</main>';
  }

  function vCertificado() {
    if (!PRO) return go('#/mais');
    var n = doneCount();
    var h = '<div class="top"><button class="back" data-back aria-label="Voltar">←</button><h1>🏆 Certificado</h1></div><main>';
    h += '<div class="box field"><label for="cnome">Nome da criança no certificado</label><input id="cnome" maxlength="30" autocomplete="off" value="' + esc(S.nome) + '" placeholder="Digite o nome"></div>';
    h += '<canvas class="cert" id="cert" width="1600" height="1130"></canvas>';
    h += '<p class="muted"><br>' + (n < 30 ? 'Faltam ' + (30 - n) + ' missões. Vocês podem ver o certificado agora, mas o combinado é entregar no dia da exposição final (missão 30)! 😉' : 'Vocês completaram as 30 missões. Parabéns, campeão!') + '</p><br>';
    h += '<button class="btn" data-baixar>⬇️ Baixar certificado</button><br><button class="btn ghost" data-printcert>🖨️ Imprimir</button></main>';
    app.innerHTML = h;
    drawCert(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawCert);
    document.getElementById('cnome').addEventListener('input', function () { drawCert(); });
  }
  function drawCert() {
    var cv = document.getElementById('cert'); if (!cv) return;
    var x = cv.getContext('2d'), W = cv.width, H = cv.height;
    var nome = (document.getElementById('cnome') || {}).value || S.nome || '';
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#ffb703'; x.lineWidth = 26; x.strokeRect(30, 30, W - 60, H - 60);
    x.strokeStyle = '#16a34a'; x.lineWidth = 6; x.strokeRect(66, 66, W - 132, H - 132);
    x.textAlign = 'center'; x.fillStyle = '#ffb703'; x.font = '90px P, sans-serif';
    for (var i = 0; i < 5; i++) x.fillText('★', W / 2 - 240 + i * 120, 220);
    x.fillStyle = '#0f1530'; x.font = '700 92px P, sans-serif'; x.fillText('CERTIFICADO DE CAMPEÃO', W / 2, 360);
    x.font = '500 40px P, sans-serif'; x.fillStyle = '#3a4163'; x.fillText('das Férias Sem Tela', W / 2, 425);
    x.font = '400 38px P, sans-serif'; x.fillText('Certificamos que', W / 2, 540);
    x.fillStyle = '#16a34a'; var fs = 110; x.font = '700 ' + fs + 'px P, sans-serif';
    var nm = nome.trim() || '________________';
    while (x.measureText(nm).width > W - 300 && fs > 50) { fs -= 6; x.font = '700 ' + fs + 'px P, sans-serif'; }
    x.fillText(nm, W / 2, 670);
    x.fillStyle = '#3a4163'; x.font = '400 38px P, sans-serif';
    x.fillText('completou as 30 missões das férias longe da tela,', W / 2, 770);
    x.fillText('com criatividade, coragem e muita diversão!', W / 2, 822);
    var d = new Date(); x.font = '500 32px P, sans-serif';
    x.fillText(d.toLocaleDateString('pt-BR'), W / 2, 930);
    x.strokeStyle = '#0f1530'; x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2 - 230, 990); x.lineTo(W / 2 + 230, 990); x.stroke();
    x.font = '400 28px P, sans-serif'; x.fillText('Assinatura da família', W / 2, 1030);
  }
  function baixarCert() {
    var cv = document.getElementById('cert'); if (!cv) return;
    cv.toBlob(function (b) { var u = URL.createObjectURL(b); var a = document.createElement('a'); a.href = u; a.download = 'certificado-ferias-sem-tela.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); }, 'image/png');
  }

  /* ---------- boas-vindas ---------- */
  var OB = [
    [BASE + 'img/m/07-4.jpg', 'Bem-vindos ao Férias Sem Tela! 🎉', 'São 30 missões para trocar a tela por diversão de verdade: pintar, construir, experimentar, se mexer e brincar em família.'],
    [BASE + 'img/m/13-3.jpg', 'Uma missão por dia', 'Abra a missão do dia, separe os materiais (quase tudo vocês já têm em casa) e sigam o passo a passo com fotos.'],
    [BASE + 'img/m/30-4.jpg', 'Ganhe estrelas ⭐', 'Toda missão cumprida vira uma estrela no calendário. ' + (PRO ? 'No dia 30, ele ganha o Certificado de Campeão com o nome dele!' : 'Complete as 30 e comemore em família!')]
  ];
  function onboarding() {
    var i = 0, d = document.createElement('div'); d.className = 'ob';
    function r() {
      d.innerHTML = '<button class="skip" data-ob="fim">Pular</button><div class="sl"><img class="pic" src="' + OB[i][0] + '" alt=""><h2>' + esc(OB[i][1]) + '</h2><p>' + esc(OB[i][2]) + '</p></div><div class="dots">' + OB.map(function (_, k) { return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('') + '</div><button class="btn" data-ob="next">' + (i < OB.length - 1 ? 'Continuar' : 'Começar as férias! 🚀') + '</button>';
    }
    d.addEventListener('click', function (e) {
      var t = e.target.closest('[data-ob]'); if (!t) return;
      if (t.getAttribute('data-ob') === 'next' && i < OB.length - 1) { i++; r(); } else { S.ob = true; save(); d.remove(); }
    });
    r(); document.body.appendChild(d);
  }

  /* ---------- celebração ---------- */
  function celebrar(id) {
    var c = document.createElement('div'); c.className = 'confetti';
    var cores = ['#16a34a', '#ffb703', '#e5484d', '#0ea5e9', '#db2777', '#f97316'];
    for (var i = 0; i < 60; i++) { var p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = cores[i % cores.length]; p.style.animationDelay = (Math.random() * .8) + 's'; c.appendChild(p); }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 3400);
    var n = doneCount(), m = document.createElement('div'); m.className = 'modal';
    var fim = n >= 30;
    m.innerHTML = '<div class="card"><div class="big">' + (fim ? '🏆' : '⭐') + '</div><h2>' + (fim ? 'Férias completas!' : 'Missão cumprida!') + '</h2><p>' + (fim ? 'As 30 missões foram cumpridas. Que orgulho!' : 'Mais uma estrela no calendário: ' + n + ' de 30.') + '</p>' + (fim && PRO ? '<button class="btn yel" data-modal="#/certificado">🏆 Ver certificado</button>' : '<button class="btn" data-modal="#/inicio">Oba! 🎉</button>') + '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { var t = e.target.closest('[data-modal]'); if (t || e.target === m) { m.remove(); if (t) go(t.getAttribute('data-modal')); } });
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button,a'); if (!t) return;
    var a;
    if ((a = t.getAttribute('data-go'))) { e.preventDefault(); go(a); return; }
    if (t.hasAttribute('data-back')) { if (history.length > 1) history.back(); else go('#/inicio'); return; }
    if ((a = t.getAttribute('data-filtro'))) { filtro = a; vMissoes(); return; }
    if ((a = t.getAttribute('data-gdes'))) { gDes = a; vBonus('desenhos'); return; }
    if ((a = t.getAttribute('data-fav'))) { var id = +a, i = S.fav.indexOf(id); if (i > -1) { S.fav.splice(i, 1); toast('Removida dos favoritos'); } else { S.fav.push(id); toast('❤️ Salva nos favoritos'); } save(); t.textContent = isFav(id) ? '❤️' : '🤍'; return; }
    if ((a = t.getAttribute('data-mat'))) { var p = a.split(':'), mid = +p[0], k = +p[1], arr = S.mat[mid] || (S.mat[mid] = []), j = arr.indexOf(k); if (j > -1) arr.splice(j, 1); else arr.push(k); save(); t.classList.toggle('on'); t.querySelector('.ck').textContent = t.classList.contains('on') ? '✓' : ''; return; }
    if ((a = t.getAttribute('data-done'))) { S.done[+a] = new Date().toLocaleDateString('pt-BR'); save(); vMissao(+a); celebrar(+a); return; }
    if ((a = t.getAttribute('data-undo'))) { delete S.done[+a]; save(); vMissao(+a); return; }
    if ((a = t.getAttribute('data-timer'))) { timer(+a); return; }
    if (t.hasAttribute('data-salvanome')) { S.nome = (document.getElementById('nome').value || '').trim().slice(0, 30); save(); toast('Nome salvo!'); return; }
    if (t.hasAttribute('data-reset')) { if (confirm('Apagar todo o progresso deste celular?')) { S = { done: {}, fav: [], nome: '', ob: true, mat: {} }; save(); toast('Progresso zerado'); go('#/inicio'); } return; }
    if (t.hasAttribute('data-print') || t.hasAttribute('data-printcert')) { window.print(); return; }
    if (t.hasAttribute('data-baixar')) { var cn = document.getElementById('cnome'); if (cn && cn.value.trim()) { S.nome = cn.value.trim().slice(0, 30); save(); } baixarCert(); return; }
  });

  /* ---------- rotas ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, '') || 'inicio', p = h.split('/');
    [].forEach.call(document.querySelectorAll('.modal,.confetti'), function (n) { n.remove(); });
    window.scrollTo(0, 0);
    switch (p[0]) {
      case 'missoes': setTab('missoes'); vMissoes(); break;
      case 'missao': setTab('missoes'); vMissao(parseInt(p[1], 10)); break;
      case 'calendario': setTab('calendario'); vCalendario(); break;
      case 'favoritos': setTab('favoritos'); vFavoritos(); break;
      case 'mais': setTab('mais'); vMais(); break;
      case 'bonus': setTab('mais'); vBonus(p[1]); break;
      case 'desenho': setTab('mais'); vDesenho(parseInt(p[1], 10)); break;
      case 'certificado': setTab('mais'); vCertificado(); break;
      default: setTab('inicio'); vInicio();
    }
  }
  window.addEventListener('hashchange', route);
  route();
  if (!S.ob) onboarding();
  if ('serviceWorker' in navigator) { window.addEventListener('load', function () { navigator.serviceWorker.register(BASE + 'sw.js', { scope: BASE }).catch(function () {}); }); }
})();
