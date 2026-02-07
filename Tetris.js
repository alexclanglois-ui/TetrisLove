const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const grid = 20;
const rows = canvas.height / grid;
const cols = canvas.width / grid;

const colors = ['❤️','💖','💘','💝','💕'];

// Tetrominoes (I piece vertical by default)
const tetrominoes = [
  [[1],[1],[1],[1]],       // I vertical
  [[1,1],[1,1]],            // O
  [[0,1,0],[1,1,1]],        // T
  [[0,1,1],[1,1,0]],        // S
  [[1,1,0],[0,1,1]],        // Z
  [[1,0,0],[1,1,1]],        // J
  [[0,0,1],[1,1,1]]         // L
];

let board = Array.from({length: rows}, () => Array(cols).fill(''));

function randomTetromino() {
  const shape = tetrominoes[Math.floor(Math.random()*tetrominoes.length)];
  return {x: Math.floor(cols/2)-1, y:0, shape, color: colors[Math.floor(Math.random()*colors.length)]};
}

let current = randomTetromino();

// Draw the board and current block
function draw() {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.font = "20px Arial";

  // Draw board
  for (let y=0;y<rows;y++){
    for (let x=0;x<cols;x++){
      if (board[y][x]) ctx.fillText(board[y][x], x*grid, y*grid+grid);
    }
  }

  // Draw current block
  current.shape.forEach((row, dy) => {
    row.forEach((val, dx) => {
      if (val) ctx.fillText(current.color, (current.x+dx)*grid, (current.y+dy)*grid+grid);
    });
  });
}

// Collision detection
function collide() {
  for (let y=0;y<current.shape.length;y++){
    for (let x=0;x<current.shape[y].length;x++){
      if (current.shape[y][x]) {
        let px = current.x + x;
        let py = current.y + y;
        if (px<0 || px>=cols || py>=rows || board[py][px]) return true;
      }
    }
  }
  return false;
}

// Merge block into board
function merge() {
  current.shape.forEach((row, y) => {
    row.forEach((val, x) => {
      if (val) board[current.y+y][current.x+x] = current.color;
    });
  });
}

// Clear lines
function clearLines() {
  let cleared = 0;
  for (let y=rows-1;y>=0;y--){
    if (board[y].every(cell => cell !== '')) {
      board.splice(y,1);
      board.unshift(Array(cols).fill(''));
      cleared++;
      y++; // recheck shifted row
    }
  }
  return cleared;
}

// Rotate a matrix 90° clockwise (works for rectangular shapes)
function rotate(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let result = Array.from({length: cols}, () => Array(rows).fill(0));

  for (let y=0;y<rows;y++){
    for (let x=0;x<cols;x++){
      result[x][rows-1-y] = matrix[y][x];
    }
  }
  return result;
}

// Valentine popup
function triggerValentine() {
  let answer = prompt("Will you be my Valentine? 💖");
  if (answer && answer.toLowerCase() === "yes") alert("Yay! 💘");
  else alert("😭 Oh no!");
}

// Move block down
function drop() {
  current.y++;
  if (collide()) {
    current.y--;
    merge();
    let lines = clearLines();
    if (lines === 4) triggerValentine(); // Tetris!
    current = randomTetromino();
    if (collide()) alert("Game Over 💔");
  }
}

// Controls
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') current.x--;
  if (e.key === 'ArrowRight') current.x++;
  if (e.key === 'ArrowDown') current.y++;
  if (e.key === 'ArrowUp') { // rotate
    const oldShape = current.shape;
    const oldX = current.x;
    current.shape = rotate(current.shape);

    // Wall kick: adjust if out of bounds
    if (collide()) {
      if (current.x < 0) current.x++;
      else if (current.x + current.shape[0].length > cols) current.x--;
      if (collide()) current.shape = oldShape; // revert if still colliding
    }
  }
  if (collide()) current.x = Math.max(0, Math.min(current.x, cols-1));
});

// Game loop
setInterval(() => {
  drop();
  draw();
}, 500);



