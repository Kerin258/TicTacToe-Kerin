// Quick logic tests for calculateWinner and basic history handling
function calculateWinner(squares, boardSize = 3) {
  const N = boardSize;

  // Rows
  for (let r = 0; r < N; r++) {
    const start = r * N;
    const first = squares[start];
    if (!first) continue;
    let ok = true;
    for (let c = 0; c < N; c++) if (squares[start + c] !== first) ok = false;
    if (ok) return { winner: first, winnerRow: Array.from({ length: N }, (_, i) => start + i) };
  }

  // Columns
  for (let c = 0; c < N; c++) {
    const first = squares[c];
    if (!first) continue;
    let ok = true;
    for (let r = 0; r < N; r++) if (squares[c + r * N] !== first) ok = false;
    if (ok) return { winner: first, winnerRow: Array.from({ length: N }, (_, i) => c + i * N) };
  }

  // Main diagonal
  const main = squares[0];
  if (main) {
    let ok = true;
    for (let k = 0; k < N; k++) if (squares[k * (N + 1)] !== main) ok = false;
    if (ok) return { winner: main, winnerRow: Array.from({ length: N }, (_, i) => i * (N + 1)) };
  }

  // Anti-diagonal
  const anti = squares[N - 1];
  if (anti) {
    let ok = true;
    for (let k = 0; k < N; k++) if (squares[(k + 1) * (N - 1)] !== anti) ok = false;
    if (ok) return { winner: anti, winnerRow: Array.from({ length: N }, (_, i) => (i + 1) * (N - 1)) };
  }

  return { winner: null, winnerRow: null };
}

function assert(cond, msg) {
  if (!cond) throw new Error('Assertion failed: ' + msg);
}

function runWinnerTests() {
  console.log('Running calculateWinner tests...');
  // N=3 row
  let s = Array(9).fill(null);
  s[0] = s[1] = s[2] = 'X';
  let res = calculateWinner(s, 3);
  assert(res.winner === 'X', '3x3 row winner should be X');
  assert(JSON.stringify(res.winnerRow) === JSON.stringify([0,1,2]), '3x3 row indices');

  // N=3 column
  s = Array(9).fill(null);
  s[1] = s[4] = s[7] = 'O';
  res = calculateWinner(s, 3);
  assert(res.winner === 'O', '3x3 col winner should be O');

  // N=3 main diag
  s = Array(9).fill(null);
  s[0] = s[4] = s[8] = 'X';
  res = calculateWinner(s, 3);
  assert(res.winner === 'X', '3x3 main diag');

  // N=3 anti diag
  s = Array(9).fill(null);
  s[2] = s[4] = s[6] = 'O';
  res = calculateWinner(s, 3);
  assert(res.winner === 'O', '3x3 anti diag');

  // N=4 row
  s = Array(16).fill(null);
  s[8] = s[9] = s[10] = s[11] = 'X';
  res = calculateWinner(s, 4);
  assert(res.winner === 'X', '4x4 row winner');

  // N=5 column
  s = Array(25).fill(null);
  [3,8,13,18,23].forEach(i => s[i] = 'X');
  res = calculateWinner(s, 5);
  assert(res.winner === 'X', '5x5 column winner');

  // no winner
  s = Array(9).fill(null);
  res = calculateWinner(s, 3);
  assert(res.winner === null, 'no winner when empty');

  console.log('calculateWinner: all tests passed');
}

function runHistorySimulation() {
  console.log('Running history simulation...');
  let boardSize = 3;
  let total = boardSize * boardSize;
  let history = [{ squares: Array(total).fill(null) }];
  let step = 0;

  function currentSquares() { return history[step].squares.slice(); }

  function winnerNow() { const cur = history[step].squares; return calculateWinner(cur, boardSize).winner; }

  function handleClick(i) {
    const xIsNext = step % 2 === 0;
    const newHistory = history.slice(0, step + 1);
    const currentSquares = [...newHistory[newHistory.length - 1].squares];
    if (calculateWinner(currentSquares, boardSize).winner || currentSquares[i]) return false;
    currentSquares[i] = xIsNext ? 'X' : 'O';
    history = [...newHistory, { squares: currentSquares }];
    step = newHistory.length;
    return true;
  }

  // simulate clicks 0,1,2
  assert(handleClick(0), 'click 0 should succeed');
  assert(handleClick(1), 'click 1 should succeed');
  assert(handleClick(2), 'click 2 should succeed');
  assert(history.length === 4, 'history length should be 4 after 3 moves');

  // jumpTo move 1
  step = 1;
  const cur = history[step].squares;
  assert(cur[0] === 'X', 'after jumpTo(1), move 0 should be X');

  // new game resets
  history = [{ squares: Array(total).fill(null) }];
  step = 0;
  assert(history.length === 1 && history[0].squares.every(v => v === null), 'newGame resets history');

  console.log('history simulation: all tests passed');
}

try {
  runWinnerTests();
  runHistorySimulation();
  console.log('ALL LOGIC TESTS PASSED');
  process.exit(0);
} catch (err) {
  console.error(err && err.message ? err.message : err);
  process.exit(2);
}
