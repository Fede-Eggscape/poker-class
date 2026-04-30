/* ═══════════════════════════════════════════════════════
   ICM COACHING – APP LOGIC
   ═══════════════════════════════════════════════════════ */

'use strict';

const RANKS = ['A','K','Q','J','T','9','8','7','6','5','4','3','2'];
const DISPLAY = { A:'A', K:'K', Q:'Q', J:'J', T:'10', 9:'9', 8:'8', 7:'7', 6:'6', 5:'5', 4:'4', 3:'3', 2:'2' };

/* ══════════════════════════════════════════
   ROUTING
══════════════════════════════════════════ */
let currentPage = 'home';

function navigate(page) {
  currentPage = page;
  renderPage(page);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  // close mobile menu
  document.getElementById('navLinks').classList.remove('open');
}

/* ══════════════════════════════════════════
   SNIPPET HELPER
══════════════════════════════════════════ */
function snips(...items) {
  return `<ul class="snip-list">${items.map(t => `<li>${t}</li>`).join('')}</ul>`;
}

/* ══════════════════════════════════════════
   MINI CARD HELPERS
══════════════════════════════════════════ */
function pcard(val, suit, small = false) {
  const cls = (suit === '♥' || suit === '♦') ? 'red' : '';
  const tag = small ? 'sc' : 'pcard';
  const vt = small ? 'sv' : 'val';
  const st = small ? 'ss' : 'suit';
  return `<span class="${tag} ${cls}"><span class="${vt}">${val}</span><span class="${st}">${suit}</span></span>`;
}

function hand(...cards) {
  return `<span class="hand-demo">${cards.join('')}</span>`;
}

// suited pair: Ace of diamonds
function sc_d(v) { return pcard(DISPLAY[v] ?? v, '♦', true); }
function sc_s(v) { return pcard(DISPLAY[v] ?? v, '♠', true); }
function sc_h(v) { return pcard(DISPLAY[v] ?? v, '♥', true); }
function sc_c(v) { return pcard(DISPLAY[v] ?? v, '♣', true); }

/* ══════════════════════════════════════════
   RANGE TABLE BUILDER
══════════════════════════════════════════ */
function buildRangeTable(rangeData) {
  const rows = [];

  // Header row (col labels)
  let headerRow = `<div class="range-row">
    <div class="range-row-label"></div>
    <div class="range-col-labels">`;
  RANKS.forEach(r => {
    headerRow += `<div class="col-lbl">${r}</div>`;
  });
  headerRow += `</div></div>`;
  rows.push(headerRow);

  // Data rows
  RANKS.forEach((rowRank, i) => {
    let row = `<div class="range-row">
      <div class="range-row-label">${rowRank}</div>`;

    RANKS.forEach((colRank, j) => {
      let hand, tier, cellClass, mc1, mc2, isPair = false;
      const rv = DISPLAY[rowRank] ?? rowRank;
      const cv = DISPLAY[colRank] ?? colRank;

      if (i === j) {
        // Pair
        hand = rowRank + rowRank;
        isPair = true;
        tier = rangeData[hand] || 0;
        mc1 = `<span class="mc mc-d"><span class="mv">${rv}</span><span class="ms">♦</span></span>`;
        mc2 = `<span class="mc mc-s"><span class="mv">${rv}</span><span class="ms">♠</span></span>`;
      } else if (i < j) {
        // Suited (row = high card)
        hand = rowRank + colRank + 's';
        tier = rangeData[hand] || 0;
        mc1 = `<span class="mc mc-d"><span class="mv">${rv}</span><span class="ms">♦</span></span>`;
        mc2 = `<span class="mc mc-d"><span class="mv">${cv}</span><span class="ms">♦</span></span>`;
      } else {
        // Offsuit (col = high card)
        hand = colRank + rowRank + 'o';
        tier = rangeData[hand] || 0;
        mc1 = `<span class="mc mc-s"><span class="mv">${cv}</span><span class="ms">♠</span></span>`;
        mc2 = `<span class="mc mc-h"><span class="mv">${rv}</span><span class="ms">♥</span></span>`;
      }

      cellClass = `rcell t${tier}${isPair ? ' pair' : ''}`;
      row += `<div class="${cellClass}" data-hand="${hand}" data-tier="${tier}" title="${hand}">
        <div class="cell-cards">${mc1}${mc2}</div>
      </div>`;
    });

    row += `</div>`;
    rows.push(row);
  });

  return rows.join('');
}

function rangeStatsHTML(rangeData, positionName) {
  const combos = countCombos(rangeData);
  const pct = ((combos / 1326) * 100).toFixed(1);
  const handCount = Object.keys(rangeData).length;
  return `
    <div class="range-stats">
      <div class="stat-pill">Posición: <strong>${positionName}</strong></div>
      <div class="stat-pill">Combos: <strong>${combos}</strong></div>
      <div class="stat-pill">% de manos: <strong>${pct}%</strong></div>
      <div class="stat-pill">Tipos de mano: <strong>${handCount}</strong></div>
    </div>`;
}

function rangeLegend() {
  return `<div class="range-legend">
    <div class="legend-item"><div class="legend-dot ld-t4"></div> Premium</div>
    <div class="legend-item"><div class="legend-dot ld-t3"></div> Fuerte</div>
    <div class="legend-item"><div class="legend-dot ld-t2"></div> Media</div>
    <div class="legend-item"><div class="legend-dot ld-t1"></div> Especulativa</div>
    <div class="legend-item"><div class="legend-dot ld-t0"></div> Fold</div>
    <div class="legend-item" style="margin-left:16px;font-size:11px;color:var(--text3)">
      ♦ = Diamond (suited) &nbsp;|&nbsp; ♠ = Spade &nbsp;|&nbsp; ♥ = Heart (offsuit) &nbsp;|&nbsp; Par = ♦ + ♠
    </div>
  </div>`;
}

/* ══════════════════════════════════════════
   POKER TABLE DIAGRAM
══════════════════════════════════════════ */
function tablePos(label, name, top, left, active = false, opener = false) {
  const cls = active ? ' highlight' : opener ? ' opener' : '';
  return `<div class="seat" style="top:${top}%;left:${left}%">
    <div class="seat-chip${cls}">${label}</div>
    <div class="seat-label">${name}</div>
  </div>`;
}

function pokerTableFullRing() {
  // Clockwise: BTN(right) → SB → BB → UTG → UTG+1 → MP → MP2 → LJ → HJ → CO → BTN
  // UTG+1 is to the LEFT of UTG when looking at the table
  return `
  <div class="table-diagram">
    <div class="felt-oval" style="position:relative;">
      <span class="felt-oval-label">TEXAS HOLD'EM</span>
      ${tablePos('BTN','Button',50,96,true)}
      ${tablePos('SB','Small Blind',78,87)}
      ${tablePos('BB','Big Blind',95,65)}
      ${tablePos('UTG','Under the Gun',95,35)}
      ${tablePos('UTG+1','UTG+1',78,13)}
      ${tablePos('MP','Middle Position',50,4)}
      ${tablePos('MP2','MP2',22,13)}
      ${tablePos('LJ','Low Jack',5,35)}
      ${tablePos('HJ','Hi Jack',5,65)}
      ${tablePos('CO','Cut-Off',22,87)}
    </div>
  </div>`;
}

function pokerTable6Max() {
  // 6 seats at 60° clockwise intervals: BTN(right) → SB → BB → UTG(left) → HJ → CO → BTN
  return `
  <div class="table-diagram">
    <div class="felt-oval" style="position:relative;">
      <span class="felt-oval-label">6-MAX</span>
      ${tablePos('BTN','Button',50,96,true)}
      ${tablePos('SB','Small Blind',87,74)}
      ${tablePos('BB','Big Blind',87,26)}
      ${tablePos('UTG','Under the Gun',50,4)}
      ${tablePos('HJ','Hi Jack',13,26)}
      ${tablePos('CO','Cut-Off',13,74)}
    </div>
  </div>`;
}

/* ══════════════════════════════════════════
   PAGE: HOME
══════════════════════════════════════════ */
function pageHome() {
  return `<div class="page active">
  <div class="home-hero">
    <div class="hero-badge">♠ Poker Classes ♣</div>
    <h1 class="hero-title">Domina el<br><span>Texas Hold'em</span></h1>
    <p class="hero-sub">Aprendé poker desde cero hasta nivel intermedio con clases estructuradas, rangos interactivos y ejemplos reales.</p>
    <div class="hero-cards">
      <a class="hero-card" href="#" data-page="p1">
        <div class="hero-card-icon">📚</div>
        <div class="hero-card-title">Principiante</div>
        <div class="hero-card-sub">4 clases · Fundamentos</div>
      </a>
      <a class="hero-card" href="#" data-page="i1">
        <div class="hero-card-icon">🎯</div>
        <div class="hero-card-title">Intermedio</div>
        <div class="hero-card-sub">2 clases · TAG / GTO</div>
      </a>
      <a class="hero-card" href="#" data-page="preflop">
        <div class="hero-card-icon">📊</div>
        <div class="hero-card-title">Rangos Pre-Flop</div>
        <div class="hero-card-sub">Open Raise por posición</div>
      </a>
      <a class="hero-card" href="#" data-page="coldcall">
        <div class="hero-card-icon">🃏</div>
        <div class="hero-card-title">Cold Call</div>
        <div class="hero-card-sub">Rangos de pago</div>
      </a>
      <a class="hero-card" href="#" data-page="practicar">
        <div class="hero-card-icon">🎮</div>
        <div class="hero-card-title">Practicar</div>
        <div class="hero-card-sub">Reto de rangos</div>
      </a>
    </div>
  </div>
</div>`;
}

/* ══════════════════════════════════════════
   PAGE: PRINCIPIANTE – CLASE 1
══════════════════════════════════════════ */
function pageP1() {
  return `<div class="page active">
<div class="lesson-layout">
  <div class="lesson-header">
    <div class="lesson-tag">📗 Principiante · Clase 1</div>
    <h1 class="lesson-title">Fundamentos del Texas Hold'em</h1>
    <p class="lesson-desc">Todo lo que necesitás saber antes de sentarte a una mesa: cartas, posiciones y jerarquía de manos.</p>
  </div>

  ${classNav('p1')}
  <div class="lesson-divider"></div>

  <!-- QUÉ ES -->
  <h2 class="section-heading">¿Qué es el Texas Hold'em?</h2>
  <div class="concept-grid">
    <div class="concept-card gold">
      <span class="concept-icon">🃏</span>
      <div class="concept-title">Hole Cards</div>
      <div class="concept-body">${snips(
        'Cada jugador recibe <strong>2 cartas privadas</strong> llamadas <em>Hole Cards</em> (cartas de hoyo).',
        'Solo vos podés verlas — son tu ventaja secreta.',
        'Con estas 2 cartas + las 5 cartas comunitarias formás la mejor mano posible de 5 cartas.'
      )}</div>
    </div>
    <div class="concept-card gold">
      <span class="concept-icon">🏆</span>
      <div class="concept-title">Objetivo</div>
      <div class="concept-body">${snips(
        'Ganar el <strong>pozo (pot)</strong>: la suma de todas las apuestas de la mano.',
        'Podés ganar mostrando la <strong>mejor mano</strong> en el Showdown.',
        'También ganás si hacés que todos los demás jugadores se retiren (Fold).'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">💰</span>
      <div class="concept-title">Ciegas (Blinds)</div>
      <div class="concept-body">${snips(
        '<strong>Small Blind (SB)</strong>: la mitad de la apuesta inicial.',
        '<strong>Big Blind (BB)</strong>: la apuesta obligatoria completa.',
        'Son apuestas obligatorias que arrancan la acción antes de ver las cartas.',
        'Las ciegas te indican cuántas vueltas podés estar sin jugar.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">⏱</span>
      <div class="concept-title">Tipos de Torneo</div>
      <div class="concept-body">${snips(
        '<strong>MTT</strong> (Multiple Table Tournament): torneo con múltiples mesas simultáneas.',
        '<strong>Deep Stack</strong>: ciegas iniciales bajas → el torneo dura más tiempo.',
        '<strong>Turbo</strong>: ciegas iniciales altas → torneo muy rápido.',
        '<strong>Órbita</strong>: cuando el botón (dealer) da una vuelta completa a la mesa.'
      )}</div>
    </div>
  </div>

  <!-- POSICIONES FULL RING -->
  <h2 class="section-heading">Posiciones de la Mesa – Full Ring (9-10 jugadores)</h2>
  <div class="tip-box">
    <span class="tip-icon">💡</span>
    <div class="tip-content"><strong>¿Por qué importa la posición?</strong> Quien actúa último tiene ventaja: ve las decisiones de todos antes de actuar. Tener posición sobre tu rival es tener el <strong>70% de la mano ganada</strong>.</div>
  </div>
  ${pokerTableFullRing()}

  <table class="hand-rank-table">
    <thead><tr><th>#</th><th>Posición</th><th>Descripción</th><th>Tipo</th></tr></thead>
    <tbody>
      <tr><td><span class="rank-badge">1</span></td><td><strong>BTN / BU</strong> – Button</td><td>El dealer. Actúa último en todas las rondas post-flop. La mejor posición.</td><td style="color:var(--gold)">Late</td></tr>
      <tr><td><span class="rank-badge">2</span></td><td><strong>CO</strong> – Cut-Off</td><td>Último antes del botón. Segunda mejor posición.</td><td style="color:var(--gold)">Late</td></tr>
      <tr><td><span class="rank-badge">3</span></td><td><strong>HJ</strong> – Hi Jack</td><td>Anterior al Cut-Off.</td><td style="color:var(--text2)">Middle</td></tr>
      <tr><td><span class="rank-badge">4</span></td><td><strong>LJ / MP3</strong> – Low Jack</td><td>Middle position avanzada.</td><td style="color:var(--text2)">Middle</td></tr>
      <tr><td><span class="rank-badge">5</span></td><td><strong>MP / MP2</strong></td><td>Posición media. En mesas de 10 hay MP y MP2.</td><td style="color:var(--text2)">Middle</td></tr>
      <tr><td><span class="rank-badge">6</span></td><td><strong>UTG+1 / UTG2</strong></td><td>Segundo después del Under the Gun.</td><td style="color:var(--red-l)">Early</td></tr>
      <tr><td><span class="rank-badge">7</span></td><td><strong>UTG</strong> – Under the Gun</td><td>El primero en actuar pre-flop. Peor posición activa.</td><td style="color:var(--red-l)">Early</td></tr>
      <tr><td><span class="rank-badge">8</span></td><td><strong>BB</strong> – Big Blind</td><td>Paga la ciega grande. Actúa último en pre-flop, primero en post-flop.</td><td style="color:var(--text3)">Blind</td></tr>
      <tr><td><span class="rank-badge">9</span></td><td><strong>SB</strong> – Small Blind</td><td>Paga la mitad de la ciega. Siempre actúa primero post-flop.</td><td style="color:var(--text3)">Blind</td></tr>
    </tbody>
  </table>

  <!-- 6-MAX -->
  <h2 class="section-heading">6-Max (hasta 6 jugadores)</h2>
  ${pokerTable6Max()}
  <div class="tip-box green">
    <span class="tip-icon">✅</span>
    <div class="tip-content"><strong>Ventaja del 6-Max:</strong> Al haber menos jugadores, estás más seguido en posiciones favorables (BTN, CO, HJ). Jugás más manos rentables y hay menos probabilidad de que alguien tenga mejor carta que vos.</div>
  </div>

  <!-- JERARQUÍA DE MANOS -->
  <h2 class="section-heading">Jerarquía de Manos (de mayor a menor)</h2>
  <table class="hand-rank-table">
    <thead><tr><th>#</th><th>Mano</th><th>Ejemplo</th><th>Descripción</th></tr></thead>
    <tbody>
      <tr>
        <td><span class="rank-badge">1</span></td>
        <td><strong>Royal Flush</strong></td>
        <td>${hand(pcard('A','♠'),pcard('K','♠'),pcard('Q','♠'),pcard('J','♠'),pcard('10','♠'))}</td>
        <td>A K Q J 10 del mismo palo.</td>
      </tr>
      <tr>
        <td><span class="rank-badge">2</span></td>
        <td><strong>Straight Flush</strong></td>
        <td>${hand(pcard('9','♥'),pcard('8','♥'),pcard('7','♥'),pcard('6','♥'),pcard('5','♥'))}</td>
        <td>5 cartas seguidas del mismo palo. Se nombra por la carta más alta.</td>
      </tr>
      <tr>
        <td><span class="rank-badge">3</span></td>
        <td><strong>Poker (Four of a Kind)</strong></td>
        <td>${hand(pcard('K','♠'),pcard('K','♥'),pcard('K','♦'),pcard('K','♣'),pcard('A','♠'))}</td>
        <td>4 cartas del mismo valor.</td>
      </tr>
      <tr>
        <td><span class="rank-badge">4</span></td>
        <td><strong>Full House</strong></td>
        <td>${hand(pcard('Q','♠'),pcard('Q','♥'),pcard('Q','♦'),pcard('6','♠'),pcard('6','♥'))}</td>
        <td>Trío + par. "Full de reinas con seises".</td>
      </tr>
      <tr>
        <td><span class="rank-badge">5</span></td>
        <td><strong>Flush (Color)</strong></td>
        <td>${hand(pcard('A','♦'),pcard('J','♦'),pcard('8','♦'),pcard('5','♦'),pcard('3','♦'))}</td>
        <td>5 cartas del mismo palo, no seguidas.</td>
      </tr>
      <tr>
        <td><span class="rank-badge">6</span></td>
        <td><strong>Straight (Escalera)</strong></td>
        <td>${hand(pcard('9','♠'),pcard('8','♥'),pcard('7','♦'),pcard('6','♠'),pcard('5','♣'))}</td>
        <td>5 cartas correlativas de distintos palos.</td>
      </tr>
      <tr>
        <td><span class="rank-badge">7</span></td>
        <td><strong>Trips (Trío)</strong></td>
        <td>${hand(pcard('7','♠'),pcard('7','♥'),pcard('7','♦'),pcard('K','♠'),pcard('2','♣'))}</td>
        <td>3 cartas del mismo valor.</td>
      </tr>
      <tr>
        <td><span class="rank-badge">8</span></td>
        <td><strong>Doble Par</strong></td>
        <td>${hand(pcard('J','♠'),pcard('J','♥'),pcard('4','♦'),pcard('4','♣'),pcard('A','♠'))}</td>
        <td>Dos pares diferentes.</td>
      </tr>
      <tr>
        <td><span class="rank-badge">9</span></td>
        <td><strong>Par (Pair)</strong></td>
        <td>${hand(pcard('A','♠'),pcard('A','♥'),pcard('K','♦'),pcard('9','♠'),pcard('3','♣'))}</td>
        <td>Dos cartas del mismo valor.</td>
      </tr>
      <tr>
        <td><span class="rank-badge">10</span></td>
        <td><strong>Carta Alta</strong></td>
        <td>${hand(pcard('A','♠'),pcard('Q','♥'),pcard('9','♦'),pcard('6','♠'),pcard('2','♣'))}</td>
        <td>Ninguna combinación. Gana la carta más alta.</td>
      </tr>
    </tbody>
  </table>

  <!-- KICKER -->
  <div class="concept-grid">
    <div class="concept-card teal wide">
      <span class="concept-icon">🔑</span>
      <div class="concept-title">El Kicker</div>
      <div class="concept-body">${snips(
        'Es la carta que <strong>desempata</strong> cuando dos jugadores tienen la misma combinación.',
        `Ejemplo: vos tenés ${sc_s('A')}${sc_d('K')}, rival tiene ${sc_s('A')}${sc_d('J')}. Board: A-7-3-2-5.`,
        'Ambos tienen un par de Ases, pero tu kicker es el <strong>K</strong> → ganás.',
        'El kicker también es la carta que acompaña a tu mano principal.'
      )}</div>
    </div>
  </div>

</div>
</div>`;
}

/* ══════════════════════════════════════════
   PAGE: PRINCIPIANTE – CLASE 2
══════════════════════════════════════════ */
function pageP2() {
  return `<div class="page active">
<div class="lesson-layout">
  <div class="lesson-header">
    <div class="lesson-tag">📗 Principiante · Clase 2</div>
    <h1 class="lesson-title">Rondas de Apuesta y Movimientos</h1>
    <p class="lesson-desc">Cómo fluye una mano de Texas Hold'em: las 5 rondas, las acciones posibles y cómo funciona el sizing básico.</p>
  </div>

  ${classNav('p2')}
  <div class="lesson-divider"></div>

  <!-- RONDAS -->
  <h2 class="section-heading">Las 5 Rondas de una Mano</h2>
  <div class="steps">
    <div class="step">
      <div class="step-num">1</div>
      <div class="step-content">
        <div class="step-title">Pre-Flop</div>
        <div class="step-desc">Cada jugador recibe sus 2 Hole Cards. Las <strong>Blinds</strong> son parte de esta ronda (son la primera apuesta). Los jugadores actúan en orden desde UTG. Se puede hacer Fold, Call a la BB, o Raise.</div>
      </div>
    </div>
    <div class="step">
      <div class="step-num">2</div>
      <div class="step-content">
        <div class="step-title">Flop – Las 3 cartas comunitarias</div>
        <div class="step-desc">Se <strong>quema una carta</strong> (burn) y luego se muestran las primeras 3 cartas comunitarias boca arriba en el centro de la mesa. Estas cartas son públicas y todos las usan. El primero en actuar es el jugador a la izquierda del botón (<em>Out of Position</em>). Si nadie apostó, podés hacer <strong>Check</strong>.</div>
      </div>
    </div>
    <div class="step">
      <div class="step-num">3</div>
      <div class="step-content">
        <div class="step-title">Turn – La 4ta carta</div>
        <div class="step-desc">Se quema otra carta y se revela la <strong>4ta carta comunitaria</strong>. Misma dinámica que el Flop. Las apuestas suelen ser más grandes en esta ronda.</div>
      </div>
    </div>
    <div class="step">
      <div class="step-num">4</div>
      <div class="step-content">
        <div class="step-title">River – La 5ta carta</div>
        <div class="step-desc">Se quema otra carta y se revela la <strong>última carta comunitaria</strong>. Es la ronda final de apuestas. Es donde se definen las batallas más importantes.</div>
      </div>
    </div>
    <div class="step">
      <div class="step-num">5</div>
      <div class="step-content">
        <div class="step-title">Showdown – Se muestran las cartas</div>
        <div class="step-desc">Si quedan 2+ jugadores después del River, muestran sus cartas. El que tiene la <strong>mejor combinación de 5 cartas</strong> (usando sus 2 hole cards + las 5 comunitarias) gana el pozo. Si alguien hace All-In y hay Call, ambos están obligados a mostrar sus cartas.</div>
      </div>
    </div>
  </div>

  <div class="tip-box">
    <span class="tip-icon">💡</span>
    <div class="tip-content"><strong>Las cartas comunitarias:</strong> Son compartidas por todos los jugadores activos. Cada jugador elige la mejor mano posible usando cualquier combinación de sus 2 cartas privadas + las 5 cartas del board.</div>
  </div>

  <!-- MOVIMIENTOS -->
  <h2 class="section-heading">Los Movimientos del Poker</h2>
  <div class="action-row">
    <div class="action-pill ap-fold">
      <span class="ap-name">FOLD</span>
      <span class="ap-desc">Retirarse · Tirar las cartas</span>
    </div>
    <div class="action-pill ap-check">
      <span class="ap-name">CHECK</span>
      <span class="ap-desc">Pasar · Sin apostar</span>
    </div>
    <div class="action-pill ap-call">
      <span class="ap-name">CALL</span>
      <span class="ap-desc">Igualar la apuesta</span>
    </div>
    <div class="action-pill ap-raise">
      <span class="ap-name">BET / RAISE</span>
      <span class="ap-desc">Apostar / Subir la apuesta</span>
    </div>
    <div class="action-pill ap-allin">
      <span class="ap-name">ALL-IN</span>
      <span class="ap-desc">Apostar todas las fichas</span>
    </div>
  </div>

  <div class="concept-grid">
    <div class="concept-card">
      <span class="concept-icon">❌</span>
      <div class="concept-title">Fold (Retirarse)</div>
      <div class="concept-body">${snips(
        'Tirás tus cartas y perdés cualquier ficha ya apostada en esa mano.',
        'No podés recuperar fichas ya apostadas.',
        'Se dice <em>"ir al mazo"</em> o Muck.',
        'Podés foldear en cualquier momento cuando es tu turno.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">✋</span>
      <div class="concept-title">Check (Pasar)</div>
      <div class="concept-body">${snips(
        'Solo disponible si <strong>nadie apostó</strong> antes en esa calle.',
        'Pasás la acción sin poner fichas.',
        'Si alguien apuesta después de vos, tenés que responder (Call, Raise o Fold).'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🟰</span>
      <div class="concept-title">Call (Igualar)</div>
      <div class="concept-body">${snips(
        'Igualás la apuesta del rival para seguir en la mano.',
        'La apuesta mínima siempre debe ser <strong>mayor o igual a la Big Blind</strong>.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">💥</span>
      <div class="concept-title">Raise (Subir)</div>
      <div class="concept-body">${snips(
        'Aumentás la apuesta del oponente.',
        'En pre-flop se llama <strong>Raise, 3-Bet, 4-Bet</strong> según cuántas subidas hubo.',
        'Se indica como <code>2X</code> (2 big blinds) o <code>X3</code> (multiplica la apuesta previa por 3).'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🚀</span>
      <div class="concept-title">All-In</div>
      <div class="concept-body">${snips(
        'Apostás <strong>todas tus fichas</strong>.',
        'Si tu rival también hace All-In y hay más fichas en juego de las que tenés, se crea un <em>side pot</em>.',
        'El Stack es tu pila de fichas total.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">📦</span>
      <div class="concept-title">Stack</div>
      <div class="concept-body">${snips(
        'Tu <strong>pila total de fichas</strong>.',
        'Es importante saber tu stack en Big Blinds (<em>BB</em>).',
        'Ejemplo: si tenés 5000 fichas y la BB es 100, tenés <strong>50BB</strong>.',
        'El tamaño de tu stack define tu estrategia.'
      )}</div>
    </div>
  </div>

  <!-- NOMENCLATURA DE RAISES -->
  <h2 class="section-heading">Nomenclatura de Raises</h2>
  <div class="concept-grid">
    <div class="concept-card gold">
      <span class="concept-icon">📐</span>
      <div class="concept-title">Cómo se indica el tamaño de la apuesta</div>
      <div class="concept-body">${snips(
        '<strong>2X</strong> (X detrás) = 2 Big Blinds. Ej: abrir a 2BB.',
        '<strong>X3</strong> (X delante) = multiplica la apuesta previa por 3. Ej: si alguien abrió a 100 y vos hacés X3, apostás 300.',
        'En pre-flop: Blinds = apuesta 1, Open Raise = apuesta 2, <strong>3-Bet</strong> = apuesta 3, <strong>4-Bet</strong> = apuesta 4.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🏆</span>
      <div class="concept-title">Ejemplo de Mano Completa</div>
      <div class="concept-body">${snips(
        '1. SB pone 50 fichas, BB pone 100 fichas (blinds).',
        '2. UTG hace Open Raise a 250 (2.5× la BB).',
        '3. CO hace un 3-Bet a 750 (×3 la subida de UTG).',
        '4. Todos foldean hasta UTG que hace Call.',
        `5. Flop: ${sc_h('A')}${sc_d('K')}${sc_s('7')}`,
        '6. UTG checkea, CO apuesta ½ pozo.',
        '7. UTG foldea. CO gana el pozo.'
      )}</div>
    </div>
  </div>

</div>
</div>`;
}

/* ══════════════════════════════════════════
   PAGE: PRINCIPIANTE – CLASE 3
══════════════════════════════════════════ */
function pageP3() {
  return `<div class="page active">
<div class="lesson-layout">
  <div class="lesson-header">
    <div class="lesson-tag">📗 Principiante · Clase 3</div>
    <h1 class="lesson-title">Estrategia y Probabilidades</h1>
    <p class="lesson-desc">La base matemática del poker: rangos, probabilidades, Pot Odds, Outs, Odds Implícitas y cuándo bluffear.</p>
  </div>

  ${classNav('p3')}
  <div class="lesson-divider"></div>

  <!-- REGLA BÁSICA -->
  <div class="tip-box red">
    <span class="tip-icon">⚠️</span>
    <div class="tip-content"><strong>Regla #1:</strong> Nunca apostar en una mano en la que tenés 0% de ganar. Si matemáticamente no podés ganar, retirarte es la única decisión correcta.</div>
  </div>

  <!-- RANGOS -->
  <h2 class="section-heading">Tipos de Rangos</h2>
  <div class="concept-grid">
    <div class="concept-card gold">
      <span class="concept-icon">🎯</span>
      <div class="concept-title">OR – Open Raise</div>
      <div class="concept-body">${snips(
        '<strong>Abrir la mano</strong>: cuando sos el primero en apostar (no las blinds).',
        'Tus Hole Cards deciden si abrís o foldeas.',
        'El rango de OR varía según tu posición.',
        'Más tight en Early Positions, más amplio en Late Positions.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">📞</span>
      <div class="concept-title">Limp (Pagar la Ciega)</div>
      <div class="concept-body">${snips(
        'Igualar solo la BB sin subir.',
        'En general <strong>no es recomendable</strong> como primer jugador porque no generás presión.',
        'Excepción: el SB puede limp en situaciones específicas.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">❄️</span>
      <div class="concept-title">Cold Call (Rango de Pago)</div>
      <div class="concept-body">${snips(
        'Pagar el Open Raise de otro jugador <strong>desde una posición que no es BB</strong>.',
        'Este rango es más reducido que el de OR.',
        'La razón: el rival ya mostró fuerza con su raise.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🔥</span>
      <div class="concept-title">3-Bet (Re-Raise)</div>
      <div class="concept-body">${snips(
        'La tercera apuesta: Blinds (1ra), OR (2da), <strong>3-Bet (3ra)</strong>.',
        'Muestra una mano muy fuerte.',
        'Se hace con premium hands o como bluff con manos que tienen equity (draws fuertes).'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🗺</span>
      <div class="concept-title">Mano Limpia</div>
      <div class="concept-body">${snips(
        'Situación donde <strong>todos foldearon hasta tu posición</strong>.',
        'Podés abrir con un rango más amplio.',
        'Hay menos oponentes que puedan tener manos fuertes.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">📍</span>
      <div class="concept-title">Early vs Late Positions</div>
      <div class="concept-body">${snips(
        '<strong>Early (UTG):</strong> Jugás primero, más jugadores actúan después → rangos más tight.',
        '<strong>Late (BTN/CO):</strong> Actuás último, tenés más info → rangos más amplios.',
        '<strong>Suited Connectors:</strong> Cartas del mismo palo y seguidas (ej: 8♦7♦). Tienen potencial para escalera y color.'
      )}</div>
    </div>
  </div>

  <!-- PROBABILIDADES -->
  <h2 class="section-heading">Probabilidades Pre-Flop</h2>
  <div class="concept-grid">
    <div class="concept-card wide">
      <div class="concept-title">Confrontaciones Comunes (Pre-Flop / All-In)</div>
      <div class="concept-body" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px">
        <div>
          <div style="margin-bottom:8px">
            <div class="vs-box">${sc_s('A')}${sc_d('A')}<span class="vs-sep">vs</span>${sc_s('7')}${sc_d('7')}<span class="vs-pct">80/20%</span></div>
            <div style="font-size:12px;color:var(--text2);margin-top:4px">Pares vs Pares (AA vs 77) → El par mayor gana el 80% de las veces.</div>
          </div>
          <div style="margin-bottom:8px">
            <div class="vs-box">${sc_s('4')}${sc_d('4')}<span class="vs-sep">vs</span>${sc_h('K')}${sc_s('Q')}<span class="vs-pct">50/50%</span></div>
            <div style="font-size:12px;color:var(--text2);margin-top:4px">Pares vs Overcards (44 vs KQ) → Se llama <strong>Flip Coin</strong>. Es casi 50/50.</div>
          </div>
          <div>
            <div class="vs-box">${sc_s('A')}${sc_d('K')}<span class="vs-sep">vs</span>${sc_h('7')}${sc_s('2')}<span class="vs-pct">65/35%</span></div>
            <div style="font-size:12px;color:var(--text2);margin-top:4px">Desiguales Mayores vs Menores (AK vs 72) → 65/35%.</div>
          </div>
        </div>
        <div>
          <div style="margin-bottom:8px">
            <div class="vs-box">${sc_s('T')}${sc_d('8')}<span class="vs-sep">vs</span>${sc_h('9')}${sc_s('7')}<span class="vs-pct">60/40%</span></div>
            <div style="font-size:12px;color:var(--text2);margin-top:4px">Desiguales Superpuestas (T8 vs 97) → 60/40%.</div>
          </div>
          <div style="margin-bottom:8px">
            <div class="vs-box">${sc_s('K')}${sc_d('Q')}<span class="vs-sep">vs</span>${sc_h('Q')}${sc_s('J')}<span class="vs-pct">70/30%</span></div>
            <div style="font-size:12px;color:var(--text2);margin-top:4px">Dominadas (KQ vs QJ, comparten carta) → 70/30%.</div>
          </div>
          <div>
            <div style="font-size:13px;color:var(--text2);padding:8px;background:var(--card2);border-radius:8px">💡 Probabilidad de espejar una de tus 2 cartas en el board: <strong style="color:var(--gold)">45%</strong>. Espejar una carta específica: <strong style="color:var(--gold)">30%</strong>. Espejar un Set (tenés un par + sale la tercera): <strong style="color:var(--gold)">12%</strong>.</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- POT ODDS -->
  <h2 class="section-heading">Pot Odds</h2>
  <div class="concept-grid">
    <div class="concept-card gold">
      <span class="concept-icon">⚖️</span>
      <div class="concept-title">¿Qué son las Pot Odds?</div>
      <div class="concept-body">${snips(
        'Son las <strong>chances que te da el pozo</strong>.',
        'Comparan lo que tenés que pagar vs lo que podés ganar.',
        'Si tu probabilidad de ganar es <strong>mayor</strong> al porcentaje del call sobre el pozo, es rentable pagar.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🧮</span>
      <div class="concept-title">Cómo calcular las Pot Odds</div>
      <div class="concept-body">${snips(
        'Fórmula: <code>Tu Call ÷ (Pozo Actual + Tu Call) × 100</code>',
        'Ejemplo: Pozo = $200, rival apuesta All-In de $100.',
        'Pozo final si pagás: $400. Tu call: $100.',
        'Pot Odds = 100 / 400 = <strong>25%</strong>.',
        'Necesitás <strong>más del 25%</strong> de probabilidad de ganar para que sea rentable.'
      )}</div>
    </div>
  </div>

  <div class="formula-block">
    <div class="f-label">Fórmula Pot Odds</div>
    Pot Odds % = [Tu Call ÷ (Pozo Actual + Tu Call)] × 100<br>
    Si tu % de ganar > Pot Odds → Pagá
  </div>

  <table class="data-table">
    <thead><tr><th>Situación</th><th>Pot Odds</th><th>¿Cuándo pagar?</th></tr></thead>
    <tbody>
      <tr><td>Rival apuesta ½ pozo</td><td>25%</td><td>Si ganás más del 25% de las veces</td></tr>
      <tr><td>Rival apuesta igual al pozo</td><td>33%</td><td>Si ganás más del 33% de las veces</td></tr>
      <tr><td>Rival apuesta 2x el pozo</td><td>40%</td><td>Si ganás más del 40% de las veces</td></tr>
      <tr><td>Rival hace All-In (pot-sized)</td><td>33%</td><td>Un Flush Draw (~35%) lo justifica</td></tr>
    </tbody>
  </table>

  <!-- OUTS -->
  <h2 class="section-heading">Outs – La Regla del 4 y el 2</h2>
  <div class="concept-grid">
    <div class="concept-card">
      <span class="concept-icon">🎴</span>
      <div class="concept-title">¿Qué son los Outs?</div>
      <div class="concept-body">${snips(
        'Son las <strong>cartas que necesitás</strong> para completar tu proyecto (draw).',
        'Ejemplo: si tenés 4 cartas de un color, necesitás una quinta del mismo palo.',
        'Un Flush Draw tiene <strong>9 outs</strong> (13 cartas del palo − 4 que ya ves = 9).'
      )}</div>
    </div>
    <div class="concept-card gold">
      <span class="concept-icon">✖️</span>
      <div class="concept-title">La Regla del 4 y el 2</div>
      <div class="concept-body">${snips(
        '<strong>En el Flop</strong> (quedan 2 cartas): <code>Outs × 4 ≈ %</code> de completar.',
        '<strong>En el Turn</strong> (queda 1 carta): <code>Outs × 2 ≈ %</code> de completar.',
        'Ejemplo (Flush Draw, 9 outs): Al flop → 9 × 4 = <strong>~36%</strong>.',
        'Al turn → 9 × 2 = <strong>~18%</strong>.'
      )}</div>
    </div>
  </div>

  <table class="data-table">
    <thead><tr><th>Proyecto (Draw)</th><th>Outs</th><th>% al Flop (×4)</th><th>% al Turn (×2)</th></tr></thead>
    <tbody>
      <tr><td>Proyecto a Color (Flush Draw)</td><td>9</td><td>~36%</td><td>~18%</td></tr>
      <tr><td>Escalera a dos puntas (OESD)</td><td>8</td><td>~32%</td><td>~16%</td></tr>
      <tr><td>Overcards (2 cartas altas)</td><td>6</td><td>~24%</td><td>~12%</td></tr>
      <tr><td>Escalera a un extremo (Gutshot)</td><td>4</td><td>~16%</td><td>~8%</td></tr>
      <tr><td>Set (par en mano)</td><td>2</td><td>~8%</td><td>~4%</td></tr>
    </tbody>
  </table>
  <div class="tip-box red">
    <span class="tip-icon">⚠️</span>
    <div class="tip-content"><strong>Regla general:</strong> Todos los proyectos van "abajo" (perdiendo) hasta que se completan. El trabajo matemático es decidir si las Pot Odds justifican seguir en la mano con un draw.</div>
  </div>

  <!-- ODDS IMPLÍCITAS -->
  <h2 class="section-heading">Odds Implícitas</h2>
  <div class="concept-grid">
    <div class="concept-card teal wide">
      <span class="concept-icon">🎩</span>
      <div class="concept-title">¿Qué son las Odds Implícitas?</div>
      <div class="concept-body">${snips(
        'Son probabilidades <strong>implícitas</strong>: te permiten desviarte de las matemáticas puras cuando tenés una mano oculta que el rival no puede esperar.',
        'Sucede cuando podés sacarle al rival muchas más fichas de lo que el pozo actual indica.',
        `Ejemplo: Tenés ${sc_d('7')}${sc_d('6')}, flop ${sc_h('8')}${sc_d('5')}${sc_s('A')}. Las Pot Odds no justifican pagar, pero si completás la escalera (con 4 o 9), tu rival con As probablemente te pague mucho más.`
      )}</div>
    </div>
  </div>

  <!-- CASH GAME -->
  <h2 class="section-heading">Cash Game – NLH2</h2>
  <div class="concept-grid">
    <div class="concept-card">
      <span class="concept-icon">💵</span>
      <div class="concept-title">Cash - NL Hold'em 2</div>
      <div class="concept-body">${snips(
        '<strong>NLH2</strong> = No Limit Hold\'em 2. Ciegas: $0.01/$0.02 USD.',
        'Empezás con una caja de <strong>100BB</strong> ($2.00).',
        'El "2" representa el máximo buy-in.',
        'Es el nivel ideal para comenzar online.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">📊</span>
      <div class="concept-title">Bankroll Management</div>
      <div class="concept-body">${snips(
        'Si tu % de ganar es <strong>mayor al %</strong> que representa tu call sobre tu bankroll, el call es matemáticamente correcto.',
        'Ejemplo: AK vs 83. AK gana el 80%.',
        'Si tenés que pagar el 10% de tu stack: 80% &gt; 10% → call correcto.'
      )}</div>
    </div>
  </div>

  <!-- BLUFFEAR -->
  <h2 class="section-heading">Cuándo Bluffear</h2>
  <div class="tip-box green">
    <span class="tip-icon">🎭</span>
    <div class="tip-content"><strong>Principio clave:</strong> Solo bluffeamos con manos que tengan <em>equity</em> (posibilidades de mejorar). No bluffeamos con manos muerta sin outs.</div>
  </div>
  <div class="concept-grid">
    <div class="concept-card green">
      <span class="concept-icon">✅</span>
      <div class="concept-title">Manos para Bluffear (con equity)</div>
      <div class="concept-body">${snips(
        '<strong>Overcards</strong> (6 outs): dos cartas altas, board bajo → podés mejorar a par.',
        '<strong>Escalera a dos puntas – OESD</strong> (8 outs): ej. tenés 9-8, board es 7-6-2.',
        '<strong>Proyecto a Color – Flush Draw</strong> (9 outs): 4 cartas del mismo palo.',
        '<strong>Par conectando + proyecto</strong>: par medio con posibilidad de mejorar.'
      )}</div>
    </div>
    <div class="concept-card red">
      <span class="concept-icon">❌</span>
      <div class="concept-title">Regla de Adrian Mateos</div>
      <div class="concept-body">${snips(
        '"Si te vas de todos los torneos con AK contra QQ (80/20), es porque algo más estás haciendo mal."',
        'El poker incluye varianza inevitable.',
        'La disciplina está en tomar siempre la decisión matemáticamente correcta, sin importar resultados a corto plazo.'
      )}</div>
    </div>
  </div>

</div>
</div>`;
}

/* ══════════════════════════════════════════
   PAGE: PRINCIPIANTE – CLASE 4
══════════════════════════════════════════ */
function pageP4() {
  return `<div class="page active">
<div class="lesson-layout">
  <div class="lesson-header">
    <div class="lesson-tag">📗 Principiante · Clase 4</div>
    <h1 class="lesson-title">Juego Post-Flop</h1>
    <p class="lesson-desc">Cómo actuar después del Flop: CBet, SPR, cuándo apostar, cuándo checkear y los tamaños de apuesta correctos.</p>
  </div>

  ${classNav('p4')}
  <div class="lesson-divider"></div>

  <!-- CBET -->
  <h2 class="section-heading">CBet – Apuesta de Continuación</h2>
  <div class="concept-grid">
    <div class="concept-card gold">
      <span class="concept-icon">📌</span>
      <div class="concept-title">¿Qué es la CBet?</div>
      <div class="concept-body">${snips(
        'La <strong>CBet (Continuation Bet)</strong> es la apuesta del agresor pre-flop en la siguiente calle (flop).',
        '"Continuás apostando" después de haber subido pre-flop.',
        'Se hace independientemente de si conectaste con el board.'
      )}</div>
    </div>
    <div class="concept-card green">
      <span class="concept-icon">✅</span>
      <div class="concept-title">¿Cuándo hacer CBet?</div>
      <div class="concept-body">${snips(
        'Por ahora, hacé CBet <strong>solo cuando tenés Top Pair o mejor</strong>.',
        'Si conectaste fuerte con el flop, apostá para construir el pozo.',
        'El objetivo: cobrar valor de manos más débiles.'
      )}</div>
    </div>
    <div class="concept-card red">
      <span class="concept-icon">🔄</span>
      <div class="concept-title">Check/Call (Segundo o Tercer Par)</div>
      <div class="concept-body">${snips(
        'Si tenés el <strong>segundo mejor par</strong> y te apuestan → hacé <strong>Check/Call</strong>.',
        'Si tenés el <strong>tercer mejor par con proyecto</strong> y te apuestan → también <strong>Check/Call</strong>.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">⬆️</span>
      <div class="concept-title">¿Cuándo Subir (Raise)?</div>
      <div class="concept-body">${snips(
        'Hacé Raise cuando tenés <strong>Top Double Pair o mejor</strong> (dos pares, siendo el par superior el más alto del board).',
        'Raramente con manos menores.',
        'Excepción: bluff con mucho equity (draw fuerte).'
      )}</div>
    </div>
  </div>

  <!-- SPR -->
  <h2 class="section-heading">SPR – Stack to Pot Ratio</h2>
  <div class="concept-grid">
    <div class="concept-card gold wide">
      <span class="concept-icon">📏</span>
      <div class="concept-title">¿Qué es el SPR?</div>
      <div class="concept-body">${snips(
        'El SPR (<em>Stack to Pot Ratio</em>) mide el <strong>"grado de compromiso"</strong> que tenés con el pozo.',
        'Relaciona tu stack efectivo con el tamaño del pozo actual.',
        'A mayor SPR, más caro es comprometerse — necesitás manos más fuertes.'
      )}</div>
    </div>
  </div>

  <div class="formula-block">
    <div class="f-label">Fórmula SPR</div>
    SPR = Stack Efectivo ÷ Tamaño del Pozo
  </div>

  <div class="formula-block">
    <div class="f-label">Stack Efectivo</div>
    Stack Efectivo = El stack MÁS CHICO entre los jugadores en la mano.<br>
    Ejemplo: P1 tiene 25BB, P2 tiene 32BB → Stack Efectivo = 25BB
  </div>

  <div class="concept-grid">
    <div class="concept-card">
      <span class="concept-icon">📊</span>
      <div class="concept-title">Ejemplo de SPR</div>
      <div class="concept-body">${snips(
        'Blinds 100/200. Stack Efectivo: 10.000 fichas.',
        'Pozo en el flop (solo las blinds): 300 fichas.',
        '<strong>SPR = 10.000 ÷ 300 = 33.3</strong>',
        'Si hacés All-In: arriesgás 10.000 para ganar 300 → apenas el <strong>3%</strong> del stack en riesgo.',
        'Con SPR alto, necesitás manos muy fuertes para comprometerte.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">⚖️</span>
      <div class="concept-title">Interpretación del SPR</div>
      <div class="concept-body">${snips(
        '<strong>SPR alto (&gt;13):</strong> Solo comprometerte con manos muy fuertes (sets, straight, flush).',
        '<strong>SPR medio (4–13):</strong> Top Pair fuerte puede ser suficiente para ir all-in.',
        '<strong>SPR bajo (&lt;4):</strong> El pozo es grande vs tu stack. Con Top Pair ya podés ir all-in.'
      )}</div>
    </div>
    <div class="concept-card teal">
      <span class="concept-icon">🎯</span>
      <div class="concept-title">Bluffeo Post-Flop</div>
      <div class="concept-body">${snips(
        'Solo bluffeamos con manos que tienen <strong>equity</strong>: draws fuertes, overcards con draw, etc.',
        'No bluffear con "aire" puro sin outs cuando hay SPR alto.'
      )}</div>
    </div>
  </div>

  <!-- SIZING POST FLOP -->
  <h2 class="section-heading">Sizing Post-Flop</h2>
  <div class="sizing-grid">
    <div class="sizing-block">
      <div class="sizing-block-title">Pre-Flop</div>
      <div class="sizing-row"><span class="sizing-label">Open Raise (OR)</span><span class="sizing-value">2.5x</span></div>
      <div class="sizing-row"><span class="sizing-label">3-Bet</span><span class="sizing-value">×3</span></div>
      <div class="sizing-row"><span class="sizing-label">4-Bet</span><span class="sizing-value">×2.5</span></div>
    </div>
    <div class="sizing-block">
      <div class="sizing-block-title">Post-Flop</div>
      <div class="sizing-row"><span class="sizing-label">Bet (CBet / Valor)</span><span class="sizing-value">½ Pozo</span></div>
      <div class="sizing-row"><span class="sizing-label">Raise</span><span class="sizing-value">×3</span></div>
    </div>
  </div>

  <div class="tip-box">
    <span class="tip-icon">💡</span>
    <div class="tip-content"><strong>Ejemplo práctico:</strong> El pozo al flop era de $1.000. Apostás la CBet = $500 (½ pozo). El rival sube a $1.500 (×3). Ahora el pozo tiene $3.500 y tenés que decidir si tu mano vale continuar.<br><br>En el post-flop, el tamaño de apuesta de <strong>½ del pozo</strong> le da al rival Pot Odds del 25%. Necesitará mejor del 25% de equity para que sea correcto pagar.</div>
  </div>

</div>
</div>`;
}

/* ══════════════════════════════════════════
   PAGE: INTERMEDIO – CLASE 1
══════════════════════════════════════════ */
function pageI1() {
  return `<div class="page active">
<div class="lesson-layout">
  <div class="lesson-header">
    <div class="lesson-tag">📘 Intermedio · Clase 1</div>
    <h1 class="lesson-title">TAG, GTO y Juego Pre-Flop</h1>
    <p class="lesson-desc">El perfil de juego óptimo, la teoría del juego óptimo y cómo dominar la etapa más importante: el pre-flop.</p>
  </div>

  ${classNav('i1')}
  <div class="lesson-divider"></div>

  <!-- TAG -->
  <h2 class="section-heading">El Perfil TAG – Tight Aggressive</h2>
  <div class="concept-grid">
    <div class="concept-card gold">
      <span class="concept-icon">🦁</span>
      <div class="concept-title">¿Qué es TAG?</div>
      <div class="concept-body">${snips(
        '<strong>Tight Aggressive (TAG)</strong> es el perfil óptimo para maximizar ganancias.',
        '<strong>TIGHT:</strong> Seleccionás cuidadosamente qué manos jugar. No desperdiciás fichas con manos débiles.',
        '<strong>AGGRESSIVE:</strong> Cuando jugás, apostás y subís con confianza. No solo llamás pasivamente.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">📈</span>
      <div class="concept-title">Características del jugador TAG</div>
      <div class="concept-body">${snips(
        '<strong>Selección de manos:</strong> Solo entra con manos con valor real según su posición.',
        '<strong>Agresividad:</strong> Cuando entra, entra apostando o subiendo. Rara vez solo llama.',
        '<strong>Posicionamiento:</strong> Explota la ventaja de actuar último siempre que puede.',
        '<strong>Resultado:</strong> Respeto de los oponentes, rentabilidad a largo plazo y minimización de errores.'
      )}</div>
    </div>
    <div class="concept-card teal">
      <span class="concept-icon">💹</span>
      <div class="concept-title">EV+ (Expected Value Positivo)</div>
      <div class="concept-body">${snips(
        'Todo lo que hace un jugador TAG tiene <strong>Valor Esperado Positivo (EV+)</strong>.',
        'Cada decisión está orientada a maximizar ganancias a largo plazo.',
        'El poker es un juego de pequeñas ventajas matemáticas acumuladas en el tiempo.'
      )}</div>
    </div>
  </div>

  <!-- GTO -->
  <h2 class="section-heading">Base GTO – Game Theory Optimal</h2>
  <div class="concept-grid">
    <div class="concept-card gold wide">
      <span class="concept-icon">🧠</span>
      <div class="concept-title">¿Qué es GTO?</div>
      <div class="concept-body">${snips(
        'GTO (<em>Game Theory Optimal</em>) es la <strong>estrategia matemáticamente correcta</strong>: las mejores decisiones según probabilidades.',
        'Un jugador GTO perfecto no puede ser explotado por ningún rival.',
        'En la práctica: usá GTO como base y aplicá <strong>juego explotativo</strong> según las fallas del rival.',
        'Ejemplo: si el rival nunca bluffea → foldearle sus apuestas fuertes.',
        'Variables a considerar: probabilidades, momento del torneo, stacks, comportamiento del rival.'
      )}</div>
    </div>
  </div>

  <!-- SIX MAX -->
  <h2 class="section-heading">Six Max vs Full Ring</h2>
  <div class="concept-grid">
    <div class="concept-card">
      <span class="concept-icon">🎰</span>
      <div class="concept-title">Full Ring (10 jugadores)</div>
      <div class="concept-body">${snips(
        'Estás en las ciegas el <strong>20%</strong> de las veces (2 de 10 posiciones).',
        'Más jugadores → más probabilidad de que alguien tenga mano fuerte.',
        'Los rangos son más tight. Más tiempo entre manos.'
      )}</div>
    </div>
    <div class="concept-card gold">
      <span class="concept-icon">⚡</span>
      <div class="concept-title">Six Max (6 jugadores) – Preferido</div>
      <div class="concept-body">${snips(
        'Estás en las ciegas el <strong>33%</strong> de las veces (2 de 6 posiciones).',
        'Más seguido en posiciones favorables (BTN, CO, HJ).',
        'Menos jugadores → menos probabilidad de que alguien tenga mejor mano.',
        'Rangos más amplios → más acción.',
        'El rango máximo de apertura se maneja en Six Max.',
        '<strong>Sin posición = perdés el 70% de la ventaja posicional.</strong>'
      )}</div>
    </div>
  </div>

  <!-- CONCEPTOS DE RANGOS PRE-FLOP -->
  <h2 class="section-heading">Conceptos Clave Pre-Flop</h2>
  <div class="concept-grid">
    <div class="concept-card">
      <span class="concept-icon">🚀</span>
      <div class="concept-title">Open Raise (OR)</div>
      <div class="concept-body">${snips(
        'Abrir la mano siendo el <strong>primer jugador</strong> en apostar (no simplemente llamar la BB).',
        'El rango de OR varía por posición.',
        'La sección <em>Rangos Pre-Flop</em> define exactamente qué manos abrís desde cada posición.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🔺</span>
      <div class="concept-title">ROL – Raise Over Limpers (ISO)</div>
      <div class="concept-body">${snips(
        'Cuando hay uno o más limpers, hacés un <strong>ISO Raise</strong> para aislar la acción.',
        'Te permite jugar en posición contra un rango débil.',
        '<strong>Tamaño:</strong> <code>×4 + 1BB por cada Limper</code>',
        'Ejemplo: 2 limpers → ×4 + 2BB = <strong>6BB</strong>.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🗜</span>
      <div class="concept-title">Squeeze</div>
      <div class="concept-body">${snips(
        'Cuando hay un Open Raise + uno o más Calls y vos subís desde atrás.',
        '<strong>Tamaño:</strong> <code>×3 + 1.5BB por cada Call previo</code>',
        'Ejemplo: OR de 3BB + 1 caller → Squeeze a 3×3 + 1.5 = <strong>10.5BB</strong>.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🔗</span>
      <div class="concept-title">Suited One Gapper</div>
      <div class="concept-body">${snips(
        `Cartas del mismo palo con <strong>un hueco en el medio</strong>. Ejemplo: ${sc_d('J')}${sc_d('9')} o ${sc_d('T')}${sc_d('8')}.`,
        'Potencial para escalera y color.',
        'Jugables en posición con SPR alto.'
      )}</div>
    </div>
    <div class="concept-card teal">
      <span class="concept-icon">💡</span>
      <div class="concept-title">La Posición lo es Todo</div>
      <div class="concept-body">${snips(
        'Tener posición (actuar último) te da acceso al <strong>70% de la mano ganada</strong>.',
        'Ves las acciones del rival antes de actuar.',
        'Controlás el tamaño del pozo.',
        'Bluffeás con más eficacia y cobrás más valor cuando conectás.',
        'Por eso los rangos de BTN y CO son mucho más amplios que el de UTG.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🃏</span>
      <div class="concept-title">Manos Especiales</div>
      <div class="concept-body">${snips(
        `<strong>Suited Connectors:</strong> Cartas del mismo palo y correlativas (ej: ${sc_d('8')}${sc_d('7')}). Potencial doble: escalera + color.`,
        '<strong>Mano limpia:</strong> Todos foldearon hasta tu posición → podés abrir más amplio.',
        '<strong>Dominated hand:</strong> Compartís carta con el rival pero él tiene mejor kicker (ej: vos AJ, rival AK). Riesgo alto al conectar con A.'
      )}</div>
    </div>
  </div>

  <div class="tip-box">
    <span class="tip-icon">📊</span>
    <div class="tip-content"><strong>Ver los Rangos Pre-Flop:</strong> En la sección <em>Rangos de Juego → Rangos Pre-Flop</em> encontrás las tablas interactivas con exactamente qué manos abrir desde cada posición (UTG, MP, CO, BTN, SB).</div>
  </div>

</div>
</div>`;
}

/* ══════════════════════════════════════════
   PAGE: INTERMEDIO – CLASE 2
══════════════════════════════════════════ */
function pageI2() {
  return `<div class="page active">
<div class="lesson-layout">
  <div class="lesson-header">
    <div class="lesson-tag">📘 Intermedio · Clase 2</div>
    <h1 class="lesson-title">Sizing y Rangos de Cold Call</h1>
    <p class="lesson-desc">Los tamaños de apuesta exactos para cada situación y cómo usar correctamente el rango de Cold Call.</p>
  </div>

  ${classNav('i2')}
  <div class="lesson-divider"></div>

  <!-- SIZING -->
  <h2 class="section-heading">Sizing – Tamaño de la Apuesta</h2>
  <div class="tip-box">
    <span class="tip-icon">💡</span>
    <div class="tip-content"><strong>Notación:</strong> <strong>X4</strong> (X delante) = multiplica la apuesta previa por 4. <strong>2X</strong> (X detrás) = 2 big blinds. Estos tamaños son estándar y matemáticamente optimizados.</div>
  </div>

  <div class="sizing-grid">
    <div class="sizing-block">
      <div class="sizing-block-title">📋 Single Raise Pot (Pre-Flop)</div>
      <div class="sizing-row">
        <span class="sizing-label">Open Raise (OR)</span>
        <span class="sizing-value">2.5x BB</span>
      </div>
      <div class="sizing-row">
        <span class="sizing-label">3-Bet (vs OR)</span>
        <span class="sizing-value">×3 el OR</span>
      </div>
      <div class="sizing-row">
        <span class="sizing-label">4-Bet (vs 3-Bet)</span>
        <span class="sizing-value">×2.5 el 3-Bet</span>
      </div>
    </div>
    <div class="sizing-block">
      <div class="sizing-block-title">🔥 Multiway Pot (Pre-Flop)</div>
      <div class="sizing-row">
        <span class="sizing-label">ROL (Raise Over Limpers)</span>
        <span class="sizing-value">×4 + 1BB/limper</span>
      </div>
      <div class="sizing-row">
        <span class="sizing-label">Squeeze (OR + Calls)</span>
        <span class="sizing-value">×3 + 1.5BB/call</span>
      </div>
    </div>
    <div class="sizing-block">
      <div class="sizing-block-title">📐 Post-Flop</div>
      <div class="sizing-row">
        <span class="sizing-label">CBet / Bet de Valor</span>
        <span class="sizing-value">½ Pozo</span>
      </div>
      <div class="sizing-row">
        <span class="sizing-label">Raise Post-Flop</span>
        <span class="sizing-value">×3</span>
      </div>
    </div>
    <div class="sizing-block">
      <div class="sizing-block-title">💡 Ejemplos Prácticos</div>
      <div class="sizing-row">
        <span class="sizing-label">OR a 2.5BB → 3-Bet</span>
        <span class="sizing-value">7.5BB</span>
      </div>
      <div class="sizing-row">
        <span class="sizing-label">ROL con 2 limpers</span>
        <span class="sizing-value">4BB + 2BB = 6BB</span>
      </div>
      <div class="sizing-row">
        <span class="sizing-label">Squeeze vs OR + 2 calls</span>
        <span class="sizing-value">3×OR + 3BB</span>
      </div>
    </div>
  </div>

  <!-- 3-BET / 4-BET -->
  <h2 class="section-heading">3-Bet y 4-Bet</h2>
  <div class="tip-box">
    <span class="tip-icon">💡</span>
    <div class="tip-content"><strong>Contexto:</strong> En pre-flop, cada apuesta tiene un número. Las blinds = apuesta 1, el Open Raise = apuesta 2, el 3-Bet = apuesta 3, el 4-Bet = apuesta 4.</div>
  </div>
  <div class="concept-grid">
    <div class="concept-card gold">
      <span class="concept-icon">🔥</span>
      <div class="concept-title">¿Qué es el 3-Bet?</div>
      <div class="concept-body">${snips(
        'El 3-Bet es la <strong>tercera apuesta</strong> en pre-flop: alguien abrió (2da apuesta) y vos subís sobre esa subida.',
        'Muestra una mano premium <strong>o</strong> es un bluff con manos que tienen buen equity.',
        'Fuerza al abridor a tomar una decisión cara: 4-Bet, Call o Fold.',
        '<strong>Sizing:</strong> <code>×3 el Open Raise</code> en posición, <code>×4</code> fuera de posición.',
        'Ejemplo: OR de 2.5BB → 3-Bet en posición = <strong>7.5BB</strong>; fuera de posición = <strong>10BB</strong>.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🃏</span>
      <div class="concept-title">Manos para 3-Bet</div>
      <div class="concept-body">${snips(
        '<strong>Valor (premium):</strong> AA, KK, QQ, JJ, AKs, AKo, AQs.',
        '<strong>Bluff (polarizado):</strong> Manos con buen equity y bloqueadores: A5s, A4s, KQs, suited connectors altos.',
        'La combinación de 3-Bets de valor + bluff hace tu rango impredecible.',
        'Evitá 3-Bet con manos de valor medio (TT, AJs): prefieren Call o depende del oponente.'
      )}</div>
    </div>
    <div class="concept-card gold">
      <span class="concept-icon">💣</span>
      <div class="concept-title">¿Qué es el 4-Bet?</div>
      <div class="concept-body">${snips(
        'El 4-Bet es la <strong>cuarta apuesta</strong>: alguien hizo 3-Bet y vos subís nuevamente.',
        'Generalmente representa una mano muy fuerte (AA, KK) o un re-bluff.',
        'El 4-Bet impone un compromiso casi total del stack.',
        '<strong>Sizing:</strong> <code>×2.5 el 3-Bet</code>.',
        'Ejemplo: 3-Bet a 7.5BB → 4-Bet = <strong>~18–20BB</strong>.'
      )}</div>
    </div>
    <div class="concept-card teal">
      <span class="concept-icon">🧮</span>
      <div class="concept-title">Dinámica 3-Bet / 4-Bet</div>
      <div class="concept-body">${snips(
        'UTG abre 2.5BB → CO hace 3-Bet a 7.5BB → UTG puede Fold, Call o 4-Bet.',
        'Si UTG hace 4-Bet a ~20BB, CO queda con: Fold (mano débil), Call (manos de valor medio) o 5-Bet All-In (AA, KK).',
        'Cuanto más al fondo va la secuencia, más comprometido está el stack.',
        'En torneos con stack de 30–40BB, un 3-Bet ya implica casi ir all-in.'
      )}</div>
    </div>
  </div>

  <!-- COLD CALL -->
  <h2 class="section-heading">Rangos de Cold Call</h2>
  <div class="concept-grid">
    <div class="concept-card gold wide">
      <span class="concept-icon">❄️</span>
      <div class="concept-title">¿Qué es el Cold Call?</div>
      <div class="concept-body">${snips(
        'El Cold Call es <strong>pagar el Open Raise de otro jugador</strong> desde una posición que no actuó antes en esa calle.',
        'Es más reducido que el OR porque el abridor ya mostró fuerza.',
        'Podría haber squeezes de jugadores de atrás.',
        'Los rangos varían según <strong>la posición del abridor y la tuya</strong>.',
        'Un CO vs UTG es más tight que un BTN vs CO porque el UTG tiene el rango más fuerte.'
      )}</div>
    </div>
  </div>

  <div class="tip-box green">
    <span class="tip-icon">📊</span>
    <div class="tip-content"><strong>Ver los Rangos de Cold Call:</strong> En la sección <em>Rangos de Juego → Rangos de Cold Call</em> encontrás todas las tablas interactivas: MP vs UTG, CO vs UTG, BTN vs UTG, SB vs UTG, BB vs UTG, y muchas más combinaciones.</div>
  </div>

  <h2 class="section-heading">Factores del Cold Call</h2>
  <div class="concept-grid">
    <div class="concept-card">
      <span class="concept-icon">📍</span>
      <div class="concept-title">Posición del Abridor</div>
      <div class="concept-body">${snips(
        'Cuanto más early position es el abridor, más tight debés ser.',
        'UTG tiene rango muy fuerte (~13%) → necesitás mano buena para pagar.',
        'BTN o SB abren muy amplio → podés hacer Cold Call con más manos (especialmente desde BB).'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🗺</span>
      <div class="concept-title">Tu Posición</div>
      <div class="concept-body">${snips(
        'Cuanto más en posición estés, más amplio puede ser tu rango.',
        'El BTN tiene la mayor ventaja posicional para hacer Cold Calls.',
        'El BB tiene descuento (ya puso fichas) y actúa last → el rango más amplio de todos.'
      )}</div>
    </div>
    <div class="concept-card">
      <span class="concept-icon">🎯</span>
      <div class="concept-title">Equity de la Mano</div>
      <div class="concept-body">${snips(
        'Para hacer Cold Call necesitás manos con buen equity contra el rango del abridor.',
        'Pares medios y altos (77+).',
        'Broadways conectadas (JTs, QJs).',
        'Suited Aces fuertes (AJs+, ATs+).',
        'Rara vez suited connectors medios sin posición.'
      )}</div>
    </div>
    <div class="concept-card teal">
      <span class="concept-icon">🧩</span>
      <div class="concept-title">BB vs Cualquier Posición</div>
      <div class="concept-body">${snips(
        'El Big Blind tiene el rango más amplio de Cold Call porque ya tiene fichas invertidas.',
        'Contra un BTN: el BB puede llamar casi el <strong>31%</strong> de todas las manos.',
        'Contra un SB: hasta el <strong>34%</strong>.',
        'El BB recibe el mejor precio posible y actúa last post-flop contra el abridor.'
      )}</div>
    </div>
  </div>

</div>
</div>`;
}

/* ══════════════════════════════════════════
   CLASS NAV COMPONENT
══════════════════════════════════════════ */
function classNav(current) {
  const beginner = [
    {id:'p1', label:'Clase 1 – Fundamentos'},
    {id:'p2', label:'Clase 2 – Rondas y Movimientos'},
    {id:'p3', label:'Clase 3 – Estrategia y Prob.'},
    {id:'p4', label:'Clase 4 – Post Flop'},
  ];
  const intermediate = [
    {id:'i1', label:'Clase 1 – TAG / GTO'},
    {id:'i2', label:'Clase 2 – Sizing / Cold Call'},
  ];

  const isInter = current.startsWith('i');
  const list = isInter ? intermediate : beginner;
  const tag = isInter ? 'Intermedio' : 'Principiante';

  const btns = list.map(c =>
    `<button class="class-nav-btn${c.id===current?' active':''}" data-page="${c.id}">${c.label}</button>`
  ).join('');

  return `<div style="margin-bottom:8px;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--text3)">${tag}</div>
  <div class="class-nav">${btns}</div>`;
}

/* ══════════════════════════════════════════
   PAGE: RANGOS PRE-FLOP
══════════════════════════════════════════ */
function pagePreflop() {
  const positions = ['UTG','MP','CO','BTN','SB'];
  const labels = {
    UTG: 'Under the Gun (UTG)',
    MP: 'Middle Position (MP)',
    CO: 'Cut-Off (CO)',
    BTN: 'Button (BTN)',
    SB: 'Small Blind (SB)'
  };

  const tabs = positions.map(p =>
    `<button class="pos-tab${p==='UTG'?' active':''}" data-pos="${p}">${p}</button>`
  ).join('');

  // render UTG by default
  const defaultRange = RANGES.openRaise['UTG'];
  const defaultTable = buildRangeTable(defaultRange);
  const defaultStats = rangeStatsHTML(defaultRange, labels['UTG']);

  return `<div class="page active">
<div class="range-page">
  <div class="range-header">
    <div class="lesson-tag">📊 Rangos Intermedios</div>
    <h1 class="range-title">Rangos Pre-Flop – Open Raise</h1>
    <p class="range-sub">Seleccioná la posición para ver exactamente qué manos abrir. Cuadro generado con mini-cartas: ♦ = suited, ♠+♥ = offsuit, ♦+♠ = par.</p>
  </div>

  <div class="position-tabs" id="preflop-tabs">${tabs}</div>

  <div id="preflop-stats">${defaultStats}</div>

  <div class="range-grid-wrap">
    <div class="range-grid-container" id="preflop-grid">${defaultTable}</div>
  </div>

  <div class="range-info" id="preflop-info">
    <span style="color:var(--text3)">Pasá el cursor sobre una celda para ver información de la mano.</span>
  </div>

  ${rangeLegend()}

  <div style="margin-top:32px">
    <h2 class="section-heading">Cómo leer el cuadro</h2>
    <div class="concept-grid">
      <div class="concept-card">
        <span class="concept-icon">📐</span>
        <div class="concept-title">Diagonal – Pares</div>
        <div class="concept-body">${snips(
          'Las celdas en la <strong>diagonal</strong> (arriba-izquierda a abajo-derecha) son los pares: AA, KK, QQ...',
          'Las mini-cartas muestran <strong>♦ + ♠</strong> del mismo valor.'
        )}</div>
      </div>
      <div class="concept-card">
        <span class="concept-icon">♦</span>
        <div class="concept-title">Triángulo Superior – Suited</div>
        <div class="concept-body">${snips(
          'Las celdas <strong>arriba de la diagonal</strong> son manos suited (mismo palo).',
          'Ejemplo: fila A, columna K = <strong>AKs</strong>.',
          'Mini-cartas: ♦ + ♦ (ambas en Diamante).'
        )}</div>
      </div>
      <div class="concept-card">
        <span class="concept-icon">♠♥</span>
        <div class="concept-title">Triángulo Inferior – Offsuit</div>
        <div class="concept-body">${snips(
          'Las celdas <strong>abajo de la diagonal</strong> son manos offsuit (palos distintos).',
          'Ejemplo: fila K, columna A = <strong>AKo</strong>.',
          'Mini-cartas: ♠ + ♥ (Pica y Corazón).'
        )}</div>
      </div>
      <div class="concept-card">
        <span class="concept-icon">🎨</span>
        <div class="concept-title">Colores</div>
        <div class="concept-body">${snips(
          '<strong>Rojo oscuro</strong> = Mano premium (siempre abrís).',
          '<strong>Naranja</strong> = Mano fuerte.',
          '<strong>Dorado</strong> = Media.',
          '<strong>Verde azulado</strong> = Especulativa.',
          '<strong>Sin color</strong> = Fold.'
        )}</div>
      </div>
    </div>
  </div>

</div>
</div>`;
}

/* ══════════════════════════════════════════
   PAGE: RANGOS COLD CALL
══════════════════════════════════════════ */
function pageColdCall() {
  const groups = [
    { label: 'vs UTG', keys: ['MP vs UTG','CO vs UTG','BTN vs UTG','SB vs UTG','BB vs UTG'] },
    { label: 'vs MP',  keys: ['CO vs MP','BTN vs MP','SB vs MP','BB vs MP'] },
    { label: 'vs CO',  keys: ['BTN vs CO','SB vs CO','BB vs CO'] },
    { label: 'vs BTN', keys: ['SB vs BTN','BB vs BTN'] },
    { label: 'vs SB',  keys: ['BB vs SB'] },
  ];

  const firstKey   = groups[0].keys[0];
  const defaultRange = RANGES.coldCall[firstKey];

  const groupTabs = groups.map((g, gi) =>
    `<button class="pos-tab${gi===0?' active':''}" data-group="${gi}">${g.label}</button>`
  ).join('');

  const subTabsHtml = groups.map((g, gi) => {
    const visible = gi === 0 ? '' : 'display:none';
    const btns = g.keys.map((k, ki) => {
      const caller = k.split(' vs ')[0];
      return `<button class="pos-tab cc-sub${ki===0&&gi===0?' active':''}" data-pos="${k}" style="font-size:12px">${caller}</button>`;
    }).join('');
    return `<div class="cc-subgroup" data-subgroup="${gi}" style="${visible}">${btns}</div>`;
  }).join('');

  return `<div class="page active">
<div class="range-page">
  <div class="range-header">
    <div class="lesson-tag">📊 Rangos Intermedios</div>
    <h1 class="range-title">Rangos de Cold Call</h1>
    <p class="range-sub">Manos con las que podés pagar un Open Raise según tu posición y la del abridor. El cuadro usa mini-cartas: ♦ = suited, ♠+♥ = offsuit, ♦+♠ = par.</p>
  </div>

  <div style="margin-bottom:8px;font-size:13px;color:var(--text2)">Posición del abridor:</div>
  <div class="position-tabs" id="coldcall-tabs" style="gap:6px;margin-bottom:10px">${groupTabs}</div>

  <div style="margin-bottom:12px;font-size:13px;color:var(--text2)">Tu posición (llamador):</div>
  <div id="coldcall-subtabs">${subTabsHtml}</div>

  <div id="coldcall-stats">${rangeStatsHTML(defaultRange, firstKey)}</div>

  <div class="range-grid-wrap">
    <div class="range-grid-container" id="coldcall-grid">${buildRangeTable(defaultRange)}</div>
  </div>

  <div class="range-info" id="coldcall-info">
    <span style="color:var(--text3)">Pasá el cursor sobre una celda para ver información de la mano.</span>
  </div>

  ${rangeLegend()}

  <div style="margin-top:32px">
    <h2 class="section-heading">Conceptos del Cold Call</h2>
    <div class="concept-grid">
      <div class="concept-card gold">
        <span class="concept-icon">📉</span>
        <div class="concept-title">El rango se achica con el abridor más early</div>
        <div class="concept-body">${snips(
          'Cuanto más temprana la posición del abridor (UTG = más tight ~13%), menos manos podés usar.',
          'El UTG tiene manos muy fuertes, así que necesitás calidad para competir.'
        )}</div>
      </div>
      <div class="concept-card">
        <span class="concept-icon">📈</span>
        <div class="concept-title">BB tiene el rango más amplio</div>
        <div class="concept-body">${snips(
          'El Big Blind ya tiene fichas invertidas y recibe el mejor precio.',
          'Puede hacer Cold Call con hasta un <strong>31–34%</strong> de manos contra BTN/SB.',
          'Contra UTG, incluso el BB solo llama ~8.6% de manos.'
        )}</div>
      </div>
      <div class="concept-card">
        <span class="concept-icon">🎯</span>
        <div class="concept-title">Posición en el Cold Call</div>
        <div class="concept-body">${snips(
          'Desde el BTN podés llamar más manos porque actuás último en todas las rondas post-flop.',
          'Sin posición (SB) el rango es mucho más reducido.'
        )}</div>
      </div>
    </div>
  </div>

</div>
</div>`;
}

/* ══════════════════════════════════════════
   PAGE: PRACTICAR
══════════════════════════════════════════ */
function quizPokerTable(activePos, openerPos = null) {
  const a = p => activePos === p;
  const o = p => openerPos === p;
  return `<div class="quiz-table-wrap">
    <div class="table-diagram">
      <div class="felt-oval" style="position:relative;">
        <span class="felt-oval-label">6-MAX</span>
        ${tablePos('BTN','Button',        50, 96, a('BTN'), o('BTN'))}
        ${tablePos('SB', 'Small Blind',   87, 74, a('SB'),  o('SB') )}
        ${tablePos('BB', 'Big Blind',     87, 26, a('BB'),  o('BB') )}
        ${tablePos('UTG','Under the Gun', 50,  4, a('UTG'), o('UTG'))}
        ${tablePos('MP', 'Middle Pos.',   13, 26, a('MP'),  o('MP') )}
        ${tablePos('CO', 'Cut-Off',       13, 74, a('CO'),  o('CO') )}
      </div>
    </div>
  </div>`;
}

function pagePracticar() {
  return `<div class="page active">
<div class="quiz-page">
  <div class="range-header">
    <div class="lesson-tag">🎮 Practicar</div>
    <h1 class="range-title">Reto de Rangos</h1>
    <ul class="snip-list" style="text-align:left;max-width:600px;margin:12px auto 0">
      <li>Se te muestra una mano y una situación al azar.</li>
      <li>Decidí si debés hacer <strong>Open Raise</strong>, <strong>Cold Call</strong> o <strong>Fold</strong>.</li>
      <li>El sistema valida tu decisión según el rango correcto.</li>
    </ul>
  </div>

  <div class="quiz-score">
    <div class="score-pill">Correctas: <strong id="qs-correct">0</strong></div>
    <div class="score-pill">Total: <strong id="qs-total">0</strong></div>
    <div class="score-pill">Racha: <strong id="qs-streak">0</strong></div>
  </div>

  <div class="quiz-panel" id="quiz-panel">
    <div class="quiz-hand-row" id="quiz-hand"></div>

    <div>
      <div class="quiz-hand-label" id="quiz-hand-label"></div>
      <div class="quiz-hand-type"  id="quiz-hand-type"></div>
    </div>

    <div id="quiz-table"></div>

    <div class="quiz-scenario" id="quiz-scenario"></div>

    <div class="quiz-question">¿Qué hacés con estas cartas?</div>

    <div class="quiz-actions" id="quiz-actions">
      <button class="quiz-btn play" id="quiz-btn-play">Jugar</button>
      <button class="quiz-btn fold" id="quiz-btn-fold">Fold</button>
    </div>

    <div class="quiz-feedback" id="quiz-feedback" style="display:none"></div>

    <button class="quiz-next" id="quiz-next" style="display:none">Siguiente mano →</button>
  </div>
</div>
</div>`;
}

function bindPracticar() {
  // Scenarios: open raise (5) + cold call (15)
  const scenarios = [];
  ['UTG','MP','CO','BTN','SB'].forEach(pos =>
    scenarios.push({ type:'openRaise', pos })
  );
  Object.keys(RANGES.coldCall).forEach(key => {
    const parts = key.split(' vs ');
    scenarios.push({ type:'coldCall', key, caller:parts[0], opener:parts[1] });
  });

  // All 169 hand types
  const allHands = [];
  RANKS.forEach(r => allHands.push(r + r));
  for (let i = 0; i < RANKS.length; i++) {
    for (let j = i+1; j < RANKS.length; j++) {
      allHands.push(RANKS[i]+RANKS[j]+'s');
      allHands.push(RANKS[i]+RANKS[j]+'o');
    }
  }

  const TIER_NAMES = ['','Especulativa','Media','Fuerte','Premium'];
  const state = { score:0, total:0, streak:0 };
  let current = null;

  function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function generate() {
    const sc = rnd(scenarios);
    let rangeObj, actionLabel, scenarioHTML, activePos;

    if (sc.type === 'openRaise') {
      rangeObj     = RANGES.openRaise[sc.pos];
      actionLabel  = 'Open Raise';
      activePos    = sc.pos;
      scenarioHTML = `Tu posición: <strong>${sc.pos}</strong>&ensp;·&ensp;Situación: <strong>Open Raise</strong>`;
    } else {
      rangeObj     = RANGES.coldCall[sc.key];
      actionLabel  = 'Cold Call';
      activePos    = sc.caller;
      scenarioHTML = `Tu posición: <strong>${sc.caller}</strong>&ensp;·&ensp;Abridor: <strong>${sc.opener}</strong>&ensp;·&ensp;Situación: <strong>Cold Call</strong>`;
    }

    // 50% in-range hand, 50% random (mostly out-of-range)
    const inRange = Object.keys(rangeObj);
    const hand = (Math.random() < 0.5 && inRange.length) ? rnd(inRange) : rnd(allHands);
    const tier = rangeObj[hand] || 0;

    const openerPos = sc.type === 'coldCall' ? sc.opener : null;
    return { hand, sc, actionLabel, scenarioHTML, activePos, openerPos, tier, shouldPlay: tier > 0 };
  }

  function renderQuestion(q) {
    const r1 = q.hand[0], r2 = q.hand[1];
    const isSuited = q.hand.endsWith('s');
    const isPair   = !isSuited && !q.hand.endsWith('o');
    const d1 = DISPLAY[r1] ?? r1, d2 = DISPLAY[r2] ?? r2;

    let c1, c2, handType;
    if (isPair) {
      c1 = `<div class="qcard red"><div class="qv">${d1}</div><div class="qs">♦</div></div>`;
      c2 = `<div class="qcard"><div class="qv">${d1}</div><div class="qs">♠</div></div>`;
      handType = 'Par';
    } else if (isSuited) {
      c1 = `<div class="qcard red"><div class="qv">${d1}</div><div class="qs">♦</div></div>`;
      c2 = `<div class="qcard red"><div class="qv">${d2}</div><div class="qs">♦</div></div>`;
      handType = 'Suited – mismo palo ♦♦';
    } else {
      c1 = `<div class="qcard"><div class="qv">${d1}</div><div class="qs">♠</div></div>`;
      c2 = `<div class="qcard red"><div class="qv">${d2}</div><div class="qs">♥</div></div>`;
      handType = 'Offsuit – distinto palo ♠♥';
    }

    document.getElementById('quiz-hand').innerHTML      = c1 + c2;
    document.getElementById('quiz-hand-label').textContent = q.hand;
    document.getElementById('quiz-hand-type').textContent  = handType;
    document.getElementById('quiz-table').innerHTML     = quizPokerTable(q.activePos, q.openerPos);
    document.getElementById('quiz-scenario').innerHTML  = q.scenarioHTML;
    document.getElementById('quiz-btn-play').textContent = q.actionLabel;

    const feedbackEl = document.getElementById('quiz-feedback');
    const nextBtn    = document.getElementById('quiz-next');
    const actionsEl  = document.getElementById('quiz-actions');
    feedbackEl.style.display      = 'none';
    feedbackEl.className          = 'quiz-feedback';
    feedbackEl.innerHTML          = '';
    nextBtn.style.display         = 'none';
    actionsEl.style.opacity       = '1';
    actionsEl.style.pointerEvents = 'auto';
  }

  function handleAnswer(played) {
    const correct = played === current.shouldPlay;
    state.total++;
    if (correct) { state.score++; state.streak++; }
    else           { state.streak = 0; }

    document.getElementById('qs-correct').textContent = state.score;
    document.getElementById('qs-total').textContent   = state.total;
    document.getElementById('qs-streak').textContent  = state.streak;

    const feedbackEl = document.getElementById('quiz-feedback');
    const actionsEl  = document.getElementById('quiz-actions');
    const nextBtn    = document.getElementById('quiz-next');

    let html = `<div class="qf-result">${correct ? '✓ ¡Correcto!' : '✗ Incorrecto'}</div>`;
    if (current.shouldPlay) {
      html += `<div class="qf-detail">Esta mano <strong>SÍ está en el rango</strong> · Tier: <strong>${TIER_NAMES[current.tier]}</strong></div>`;
    } else {
      html += `<div class="qf-detail">Esta mano <strong>NO está en el rango</strong> · La jugada correcta es <strong>Fold</strong></div>`;
    }

    feedbackEl.className          = `quiz-feedback ${correct ? 'correct' : 'wrong'}`;
    feedbackEl.innerHTML          = html;
    feedbackEl.style.display      = 'block';
    actionsEl.style.opacity       = '0.35';
    actionsEl.style.pointerEvents = 'none';
    nextBtn.style.display         = 'block';
  }

  current = generate();
  renderQuestion(current);

  document.getElementById('quiz-btn-play').addEventListener('click', () => handleAnswer(true));
  document.getElementById('quiz-btn-fold').addEventListener('click', () => handleAnswer(false));
  document.getElementById('quiz-next').addEventListener('click', () => {
    current = generate();
    renderQuestion(current);
  });
}

/* ══════════════════════════════════════════
   RENDER ENGINE
══════════════════════════════════════════ */
function renderPage(page) {
  const app = document.getElementById('app');

  switch (page) {
    case 'home':      app.innerHTML = pageHome(); break;
    case 'p1':        app.innerHTML = pageP1(); break;
    case 'p2':        app.innerHTML = pageP2(); break;
    case 'p3':        app.innerHTML = pageP3(); break;
    case 'p4':        app.innerHTML = pageP4(); break;
    case 'i1':        app.innerHTML = pageI1(); break;
    case 'i2':        app.innerHTML = pageI2(); break;
    case 'preflop':   app.innerHTML = pagePreflop(); bindRangePage('preflop'); break;
    case 'coldcall':  app.innerHTML = pageColdCall(); bindRangePage('coldcall'); break;
    case 'practicar': app.innerHTML = pagePracticar(); bindPracticar(); break;
    default:          app.innerHTML = pageHome();
  }

  // bind all data-page links/buttons within new content
  bindNavLinks(app);
}

/* ══════════════════════════════════════════
   RANGE PAGE INTERACTIONS
══════════════════════════════════════════ */
function bindRangePage(type) {
  const isPreflop = type === 'preflop';
  const tabsContainer = document.getElementById(`${type}-tabs`);
  const gridEl       = document.getElementById(`${type}-grid`);
  const statsEl      = document.getElementById(`${type}-stats`);
  const infoEl       = document.getElementById(`${type}-info`);

  const rangeMap = isPreflop ? RANGES.openRaise : RANGES.coldCall;
  const labelMap = isPreflop ? {
    UTG: 'Under the Gun (UTG)', MP: 'Middle Position (MP)',
    CO: 'Cut-Off (CO)', BTN: 'Button (BTN)', SB: 'Small Blind (SB)'
  } : null;

  const TIER_LABELS = ['', 'Especulativa / Playable', 'Media', 'Fuerte', 'Premium'];
  const TIER_COLORS = ['', 'var(--teal)', 'var(--yellow)', 'var(--orange)', 'var(--red-l)'];
  const action = isPreflop ? 'Open Raise' : 'Cold Call';
  const RESET_MSG = '<span style="color:var(--text3)">Pasá el cursor sobre una celda para ver información de la mano.</span>';

  // ── single hover listener on gridEl (event delegation, lives for page lifetime)
  gridEl.addEventListener('mouseover', e => {
    const cell = e.target.closest('.rcell');
    if (!cell) return;
    const hand = cell.dataset.hand;
    const tier = parseInt(cell.dataset.tier);
    if (!hand) return;

    const inRange = tier > 0;
    const handType = hand.endsWith('s') ? 'Suited (mismo palo) – ♦♦'
                   : hand.endsWith('o') ? 'Offsuit (distinto palo) – ♠♥'
                   : 'Par – ♦♠';
    const combos   = hand.endsWith('s') ? 4 : hand.endsWith('o') ? 12 : 6;

    infoEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
        <strong style="font-size:22px">${hand}</strong>
        <span style="color:var(--text2);font-size:14px">${handType} · ${combos} combos</span>
        <span style="color:${inRange ? TIER_COLORS[tier] : 'var(--text3)'};font-weight:600;font-size:14px">
          ${inRange ? '✓ ' + action + ' – ' + TIER_LABELS[tier] : '✕ Fold'}
        </span>
      </div>`;
  });

  gridEl.addEventListener('mouseleave', () => { infoEl.innerHTML = RESET_MSG; });

  if (isPreflop) {
    // ── preflop: single-level tab switching
    tabsContainer.addEventListener('click', e => {
      const btn = e.target.closest('.pos-tab');
      if (!btn) return;
      const pos   = btn.dataset.pos;
      const range = rangeMap[pos];
      if (!range) return;

      tabsContainer.querySelectorAll('.pos-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      gridEl.innerHTML  = buildRangeTable(range);
      statsEl.innerHTML = rangeStatsHTML(range, labelMap[pos]);
      infoEl.innerHTML  = RESET_MSG;
    });
  } else {
    // ── cold call: two-level (group → sub-tab)
    const subtabsWrap = document.getElementById('coldcall-subtabs');

    tabsContainer.addEventListener('click', e => {
      const btn = e.target.closest('.pos-tab');
      if (!btn || btn.dataset.group === undefined) return;
      const gi = parseInt(btn.dataset.group);

      tabsContainer.querySelectorAll('.pos-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // show matching subgroup, hide others
      subtabsWrap.querySelectorAll('.cc-subgroup').forEach(sg => {
        sg.style.display = parseInt(sg.dataset.subgroup) === gi ? '' : 'none';
      });

      // auto-select first sub-tab of the new group
      const activeGroup = subtabsWrap.querySelector(`.cc-subgroup[data-subgroup="${gi}"]`);
      const firstSub = activeGroup && activeGroup.querySelector('.cc-sub');
      if (firstSub) firstSub.click();
    });

    subtabsWrap.addEventListener('click', e => {
      const btn = e.target.closest('.cc-sub');
      if (!btn) return;
      const pos   = btn.dataset.pos;
      const range = rangeMap[pos];
      if (!range) return;

      subtabsWrap.querySelectorAll('.cc-sub').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      gridEl.innerHTML  = buildRangeTable(range);
      statsEl.innerHTML = rangeStatsHTML(range, pos);
      infoEl.innerHTML  = RESET_MSG;
    });
  }
}

/* ══════════════════════════════════════════
   BIND NAV LINKS
══════════════════════════════════════════ */
function bindNavLinks(root) {
  root.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigate(el.dataset.page);
    });
  });
}

/* ══════════════════════════════════════════
   NAVBAR SETUP
══════════════════════════════════════════ */
function setupNav() {
  // direct-page buttons (e.g. Practicar)
  document.querySelectorAll('.nav-btn[data-page]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.page));
  });

  // section buttons → navigate to default page + toggle dropdown on mobile
  document.querySelectorAll('.nav-btn[data-section]').forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.dataset.section;
      if (window.innerWidth <= 768) {
        // mobile: toggle dropdown
        btn.closest('.nav-group').classList.toggle('open');
      } else {
        // desktop: navigate to default section page
        if (section === 'clases')  navigate('p1');
        if (section === 'rangos')  navigate('preflop');
      }
    });
  });

  // dropdown items
  document.querySelectorAll('.dd-item[data-page]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.page));
  });

  // brand link
  document.querySelector('.nav-brand')?.addEventListener('click', e => {
    e.preventDefault();
    navigate('home');
  });

  // hamburger toggle
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // close menu when clicking outside
  document.addEventListener('click', e => {
    if (!e.target.closest('.navbar')) {
      navLinks.classList.remove('open');
    }
  });
}

/* ══════════════════════════════════════════
   INIT
══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  setupNav();
  renderPage('home');
});
