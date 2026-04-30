/* ═══════════════════════════════════════════════════════
   ICM COACHING – RANGE DATA
   Tier: 4=premium · 3=strong · 2=medium · 1=speculative · 0=fold
   ═══════════════════════════════════════════════════════ */

function buildRange(tiers) {
  const out = {};
  tiers.forEach(([t, hands]) => hands.forEach(h => (out[h] = t)));
  return out;
}

function countCombos(rangeObj) {
  let n = 0;
  Object.keys(rangeObj).forEach(h => {
    if (h.endsWith('s')) n += 4;
    else if (h.endsWith('o')) n += 12;
    else n += 6; // pair
  });
  return n;
}

const RANGES = {

  /* ═══ OPEN RAISE ═══════════════════════════════════════ */
  openRaise: {

    UTG: buildRange([
      [4, ['AA','KK','AKo','AKs']],
      [3, ['QQ','JJ','AQo','AQs','AJs','KQo']],
      [2, ['TT','ATs','KQs','KJs','KTs','QJs','QTs','JTs','AJo']],
      [1, ['99','88','77','66','55',
            'J9s','T9s','98s','87s','76s','65s']]
    ]),

    // MP = UTG + 22,33,44,54s,86s,T8s,A4s,A5s,A8s,A9s,ATo
    MP: buildRange([
      [4, ['AA','KK','AKo','AKs']],
      [3, ['QQ','JJ','AQo','AQs','AJs','KQo']],
      [2, ['TT','ATs','A9s','A8s','KQs','KJs','KTs','QJs','QTs','JTs','AJo','ATo']],
      [1, ['99','88','77','66','55','44','33','22',
            'A5s','A4s',
            'J9s','T9s','T8s','98s','87s','86s','76s','65s','54s']]
    ]),

    // CO = MP + 64s,75s,97s,T7s,J8s,Q7s,Q8s,Q9s,K6s,K7s,K8s,K9s,A2s,A3s,A6s,A7s,T9o,JTo,QJo,KJo
    CO: buildRange([
      [4, ['AA','KK','AKo','AKs']],
      [3, ['QQ','JJ','AQo','AQs','AJs','KQo']],
      [2, ['TT','ATs','A9s','A8s','A7s','A6s',
            'KQs','KJs','KTs','K9s','K8s','K7s','K6s',
            'QJs','QTs','Q9s','Q8s','Q7s',
            'J9s','J8s','J7s','JTs',
            'KJo','AJo','ATo','JTo']],
      [1, ['99','88','77','66','55','44','33','22',
            'A5s','A4s','A3s','A2s',
            'T7s','T8s','T9s','97s','98s',
            '87s','86s','76s','75s','65s','64s','54s',
            'T9o','QJo']]
    ]),

    // BTN = CO + 74s,85s,96s,T6s,J4s,J5s,J6s,J7s,Q2s-Q6s,K2s-K5s,A2o-A9o,K7o-K9o,Q8o,Q9o,J9o,T8o,98o,87o
    BTN: buildRange([
      [4, ['AA','KK','AKo','AKs']],
      [3, ['QQ','JJ','AQo','AQs','AJs','KQo']],
      [2, ['TT','ATs','A9s','A8s','A7s','A6s',
            'KQs','KJs','KTs','K9s','K8s','K7s','K6s',
            'QJs','QTs','Q9s','Q8s','Q7s','Q6s',
            'J8s','J7s','J9s','JTs',
            'KJo','KTo','K9o','K8o','K7o','AJo','ATo','JTo','QTo','Q9o','Q8o']],
      [1, ['99','88','77','66','55','44','33','22',
            'A5s','A4s','A3s','A2s',
            'K5s','K4s','K3s','K2s',
            'Q5s','Q4s','Q3s','Q2s',
            'J6s','J5s','J4s',
            'T6s','T7s','T8s','T9s',
            '96s','97s','98s','85s','86s','87s','74s','75s','76s','65s','64s','54s',
            'A2o','A3o','A4o','A5o','A6o','A7o','A8o','A9o',
            'T8o','T9o','J9o','QJo','98o','87o']]
    ]),

    // SB = rango exacto del txt
    SB: buildRange([
      [4, ['AA','KK','AKo','AKs']],
      [3, ['QQ','JJ','AQo','AQs','AJs','AJo','KQo','KQs']],
      [2, ['TT','99','ATs','A9s','A8s',
            'KJs','KTs','K9s',
            'QJs','QTs','Q9s',
            'JTs','J9s','T9s',
            'ATo','A9o','A8o','A7o',
            'KJo','KTo','K9o',
            'QJo','QTo','Q9o',
            'JTo','J9o','T9o','98o']],
      [1, ['88','77','66','55','44','33','22',
            'A7s','A6s','A5s','A4s','A3s','A2s',
            'K8s','K7s','K6s','K5s','K4s','K3s','K2s',
            'Q8s','Q7s','Q6s','Q5s','Q4s',
            'J8s','J7s',
            'T8s','T7s','98s','97s','87s','86s','76s','75s','65s','64s','54s']]
    ])
  },

  /* ═══ COLD CALL ══════════════════════════════════════════ */
  coldCall: {

    'MP vs UTG': buildRange([
      [3, ['QQ','AKo','AKs','AQs','AQo']],
      [2, ['JJ','TT','AJs','KQs']],
      [1, ['99','88','77',
            'JTs','T9s','98s']]
    ]),

    'CO vs UTG': buildRange([
      [3, ['QQ','AKo','AKs','AQs']],
      [2, ['JJ','TT','AJs','ATs','KQs']],
      [1, ['99','88','77','66','55',
            'JTs','T9s','98s','87s',
            'AQo']]
    ]),

    'BTN vs UTG': buildRange([
      [3, ['QQ','AKo','AKs','AQs']],
      [2, ['JJ','TT','AJs','ATs','KQs']],
      [1, ['99','88','77','66','55','44','33',
            'JTs','T9s','98s','87s','76s',
            'AQo']]
    ]),

    'SB vs UTG': buildRange([
      [3, ['QQ','AKo','AKs','AQs','AQo']],
      [2, ['JJ','TT']],
      [1, ['99','88','77','66','55','44']]
    ]),

    'BB vs UTG': buildRange([
      [3, ['QQ','AKo','AKs','AQs','AQo']],
      [2, ['JJ','TT','AJs','ATs','KQs']],
      [1, ['99','88','77','66','55','44','33','22',
            'JTs']]
    ]),

    'CO vs MP': buildRange([
      [3, ['QQ','AKo','AKs','AQs','AQo']],
      [2, ['JJ','TT','AJs','ATs','KQs','KJs']],
      [1, ['99','88','77','66','55',
            'QJs','JTs','T9s','98s','87s','76s']]
    ]),

    'BTN vs MP': buildRange([
      [3, ['AKo','AQs','AQo']],
      [2, ['JJ','TT','AJs','ATs','KQs','KJs']],
      [1, ['99','88','77','66','55','44','33',
            'KTs','QJs','QTs','JTs','J9s','T9s','98s','87s','76s','65s']]
    ]),

    'SB vs MP': buildRange([
      [3, ['QQ','AKo','AQs','AQo']],
      [2, ['JJ','TT','KQs']],
      [1, ['99','88','77','66','55','44']]
    ]),

    'BB vs MP': buildRange([
      [3, ['QQ','AKo','AKs','AQs','AQo']],
      [2, ['JJ','TT','AJs','ATs','KQs','KJs']],
      [1, ['99','88','77','66','55','44','33','22',
            'QJs','JTs']]
    ]),

    'BTN vs CO': buildRange([
      [2, ['TT','AJs','ATs','A9s','KQs','KJs','AQo','KQo','AJo']],
      [1, ['99','88','77','66','55','44','33','22',
            'QJs','QTs','KTs','JTs','J9s','T9s','T8s',
            '98s','87s','76s','65s','54s']]
    ]),

    'SB vs CO': buildRange([
      [2, ['TT','KQs','KJs','QJs','AJs','ATs','AQo','KQo','AJo']],
      [1, ['99','88','77','66']]
    ]),

    'BB vs CO': buildRange([
      [2, ['JJ','TT','AJs','ATs','A9s','KQs','KJs','KTs','QJs','QTs','AQo','KQo','AJo']],
      [1, ['99','88','77','66','55','44','33','22',
            'JTs','T9s']]
    ]),

    'SB vs BTN': buildRange([
      [2, ['TT','KQs','KJs','KTs','QJs','AJs','ATs','A9s','KQo','KJo','AJo','QJo']],
      [1, ['99','88','77',
            'JTs']]
    ]),

    'BB vs BTN': buildRange([
      [2, ['TT','99','ATs','A9s','A8s','A7s','A6s',
            'KQs','KJs','KTs','K9s','K8s',
            'QJs','QTs',
            'AJo','ATo','KQo','KJo','KTo','QJo','QTo','JTo','Q9o','K9o']],
      [1, ['88','77','66','55','44','33','22',
            'A5s','A4s','A3s','A2s',
            'K7s','K6s','K5s',
            'Q9s','Q8s','Q7s',
            'JTs','J9s','J8s','J7s',
            'T9s','T8s','98s','87s',
            'A9o','A8o','A7o','A6o','A5o','A4o','A3o','A2o',
            'J9o','T9o','98o']]
    ]),

    'BB vs SB': buildRange([
      [2, ['99','ATs','A9s','A8s',
            'KQs','KJs','KTs','K9s',
            'QJs','QTs',
            'JTs','J9s','T9s',
            'AJo','ATo','KQo','KJo','KTo','QJo','QTo','JTo']],
      [1, ['88','77','66','55','44','33','22',
            'A7s','A6s','A5s','A4s','A3s','A2s',
            'K8s','K7s','K6s','K5s',
            'Q9s','Q8s','Q7s','Q6s',
            'J8s','J7s',
            'T8s','T7s','98s','97s','87s','86s','76s','75s','65s','54s',
            'A9o','A8o','A7o','A6o','A5o',
            'K9o','K8o',
            'Q9o',
            'J9o','J8o',
            'T9o','T8o',
            '98o']]
    ])
  }
};

/* ── helpers exposed globally ── */
window.RANGES = RANGES;
window.countCombos = countCombos;
