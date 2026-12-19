const $ = id => document.getElementById(id);

/* 1. Regex -> NFA (Thompson). Order: * first, then concatenation, then union */
function buildNFA(src) {
  const re = src.replace(/\s/g, '');
  let pos = 0;
  const eps = [], sym = [], alpha = new Set();
  const state = () => { eps.push([]); sym.push({}); return eps.length - 1; };
  const isUnion = c => c === 'U' || c === '|' || c === '∪';

  function union() {
    let a = concat();
    while (isUnion(re[pos])) {
      pos++;
      const b = concat(), s = state(), t = state();
      eps[s].push(a[0], b[0]); eps[a[1]].push(t); eps[b[1]].push(t);
      a = [s, t];
    }
    return a;
  }
  function concat() {
    let a = star();
    while (pos < re.length && re[pos] !== ')' && !isUnion(re[pos])) {
      const b = star();
      eps[a[1]].push(b[0]);
      a = [a[0], b[1]];
    }
    return a;
  }
  function star() {
    let a = atom();
    while (re[pos] === '*') {
      pos++;
      const s = state(), t = state();
      eps[s].push(a[0], t); eps[a[1]].push(a[0], t);
      a = [s, t];
    }
    return a;
  }
  function atom() {
    const c = re[pos++];
    if (c === undefined || c === ')' || c === '*' || isUnion(c))
      throw Error('The expression has a missing symbol or an extra operator.');
    if (c === '(') {
      const a = union();
      if (re[pos++] !== ')') throw Error('Add the missing ")".');
      return a;
    }
    const s = state(), t = state();
    if (c === 'e' || c === 'ε') eps[s].push(t);
    else if (c !== '\\' && c !== '∅') { sym[s][c] = t; alpha.add(c); }
    return [s, t];
  }
  const [start, end] = union();
  if (pos < re.length) throw Error('There is an extra ")".');
  return { eps, sym, start, end, alpha: [...alpha].sort() };
}

/* 2. NFA -> DFA (subset construction). State 0 is the start state */
function buildDFA(n) {
  const closure = list => {
    const set = new Set(list);
    for (const q of set) n.eps[q].forEach(r => set.add(r));
    return [...set].sort((a, b) => a - b);
  };
  const sets = [closure([n.start])], ids = new Map([[String(sets[0]), 0]]), next = [], acc = [];
  for (let q = 0; q < sets.length; q++) {
    acc[q] = sets[q].includes(n.end);
    next[q] = {};
    for (const c of n.alpha) {
      const to = closure(sets[q].filter(s => c in n.sym[s]).map(s => n.sym[s][c]));
      if (!ids.has(String(to))) {
        if (sets.length >= 200) throw Error('This expression is too large. Try a shorter one.');
        ids.set(String(to), sets.length); sets.push(to);
      }
      next[q][c] = ids.get(String(to));
    }
  }
  // live = an accept state can still be reached from here
  const live = [...acc];
  for (let k = 0; k < sets.length; k++)
    next.forEach((row, q) => { if (Object.values(row).some(r => live[r])) live[q] = true; });
  return { next, acc, live, alpha: n.alpha };
}

// Read string w from state q. Unknown symbols give undefined (rejected)
const run = (d, w, q = 0) => [...w].reduce((s, c) => d.next[s]?.[c], q);
const accepts = (d, w) => !!d.acc[run(d, w)];

/* 3. Accepted strings, shortest first (breadth-first search) */
function generate(d, minLen = 0, count = 30) {
  const out = [];
  let level = d.live[0] ? [['', 0]] : [];
  for (let len = 0; level.length && len <= minLen + 25 && out.length < count; len++) {
    const nextLevel = [];
    for (const [w, q] of level) {
      if (len >= minLen && d.acc[q] && out.length < count) out.push(w);
      for (const c of d.alpha) {
        const r = d.next[q][c];
        if (d.live[r] && nextLevel.length < 5000) nextLevel.push([w + c, r]);
      }
    }
    level = nextLevel;
  }
  return out;
}

/* 4. Can y be repeated any number of times (including 0)? */
function orbit(d, q, y) {
  const seen = new Set();
  while (!seen.has(q)) { seen.add(q); q = run(d, y, q); }
  return [...seen];
}
function validSplits(d, s, p) {
  const list = [];
  for (let i = 0; i < p; i++)
    for (let j = i + 1; j <= p && j <= s.length; j++)
      if (orbit(d, run(d, s.slice(0, i)), s.slice(i, j)).every(q => accepts_from(d, q, s.slice(j))))
        list.push([i, j]);
  return list;
}
const accepts_from = (d, q, z) => !!d.acc[run(d, z, q)];

/* Find a shortest-suffix string (length >= p) that has NO valid split.
   Returns null if every such string can be pumped. */
function findBad(d, p) {
  if (d.alpha.length ** p > 20000) throw Error('p is too large to compute here. Try a smaller expression.');
  let words = [''];
  for (let k = 0; k < p; k++) words = words.flatMap(w => d.alpha.map(c => w + c));
  const queue = [], seen = new Set();
  const push = (w, q, sets) => {
    if (!d.live[q]) return;
    const unique = [...new Set(sets.map(String))].sort();
    const key = q + ':' + unique.join(';');
    if (seen.has(key)) return;
    if (seen.size > 50000) throw Error('This expression needs too much computation. Try a smaller one.');
    seen.add(key);
    queue.push([w, q, unique.map(t => t.split(',').map(Number))]);
  };
  for (const w of words) {
    const sets = [];
    for (let i = 0; i < p; i++)
      for (let j = i + 1; j <= p; j++)
        sets.push(orbit(d, run(d, w.slice(0, i)), w.slice(i, j)).map(q => run(d, w.slice(j), q)));
    push(w, run(d, w), sets);
  }
  for (let h = 0; h < queue.length; h++) {
    const [w, q, sets] = queue[h];
    // bad: w is accepted, and every split fails for some i
    if (d.acc[q] && sets.every(t => t.some(r => !d.acc[r]))) return w;
    for (const c of d.alpha)
      push(w + c, d.next[q][c], sets.map(t => [...new Set(t.map(r => d.next[r][c]))].sort((a, b) => a - b)));
  }
  return null;
}

function minPumping(d) {
  let p = 1, previousBad = null, bad;
  while ((bad = findBad(d, p)) !== null) { previousBad = bad; p++; }
  return { p, previousBad };
}

/* 5. User interface */
let dfa, P;
const show = w => w === '' ? 'ε' : w;

function load() {
  $('error').textContent = $('testOut').textContent = $('genOut').textContent = $('minOut').textContent = '';
  $('pump').hidden = true;
  try { dfa = buildDFA(buildNFA($('re').value)); }
  catch (e) { dfa = null; $('error').textContent = e.message; }
}

function drawPump() {
  const s = $('s').value, i = +$('i').value;
  $('iVal').textContent = i;
  $('tiles').textContent = $('pumpOut').textContent = '';
  if (!accepts(dfa, s) || s.length < P) {
    $('pumpOut').textContent = `Enter a string from the language with length at least ${P}.`;
    return;
  }
  if (!$('split').value) return;
  const [a, b] = $('split').value.split(',').map(Number);
  const x = s.slice(0, a), y = s.slice(a, b), z = s.slice(b);
  const addTiles = (text, cls) => [...text].forEach(c => {
    const t = document.createElement('span');
    t.className = cls; t.textContent = c; $('tiles').append(t);
  });
  addTiles(x, 'cx'); addTiles(y.repeat(i), 'cy'); addTiles(z, 'cz');
  const result = x + y.repeat(i) + z;
  $('pumpOut').textContent = `x = ${show(x)}, y = ${y}, z = ${show(z)}. New string: ${show(result)} — ${accepts(dfa, result) ? 'in the language ✓' : 'not in the language ✗'}`;
}

function fillSplits() {
  const s = $('s').value;
  $('split').textContent = '';
  if (accepts(dfa, s) && s.length >= P)
    for (const [a, b] of validSplits(dfa, s, P))
      $('split').add(new Option(`x=${show(s.slice(0, a))}  y=${s.slice(a, b)}  z=${show(s.slice(b))}`, `${a},${b}`));
  drawPump();
}

$('re').oninput = load;
$('testBtn').onclick = () => {
  if (dfa) $('testOut').textContent = accepts(dfa, $('test').value) ? '✓ Accepted: the string is in the language.' : '✗ Rejected: the string is not in the language.';
};
$('genBtn').onclick = () => {
  if (dfa) $('genOut').textContent = generate(dfa).map(show).join(',  ') || 'The language is empty.';
};
$('minBtn').onclick = () => {
  if (!dfa) return;
  try {
    const { p, previousBad } = minPumping(dfa);
    P = p;
    const sample = generate(dfa, p, 1)[0];
    $('minOut').textContent = `Minimum pumping length p = ${p}. ` +
      (previousBad !== null ? `p = ${p - 1} fails because "${previousBad}" cannot be pumped. ` : '') +
      (sample === undefined ? `No string has length ${p} or more, so the condition holds automatically.` : '');
    $('pump').hidden = sample === undefined;
    if (sample !== undefined) { $('s').value = sample; fillSplits(); }
  } catch (e) { $('minOut').textContent = e.message; $('pump').hidden = true; }
};
$('s').oninput = fillSplits;
$('split').onchange = $('i').oninput = drawPump;

for (const ex of ['10*1', '1*01*01*', '0001*', '(01)*', 'aabUa*b*']) {
  const b = document.createElement('button');
  b.textContent = ex;
  b.onclick = () => { $('re').value = ex; load(); };
  $('examples').append(b);
}
load();
