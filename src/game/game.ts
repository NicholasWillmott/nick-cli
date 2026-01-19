
// capture args
const [colsStr,rowsStr] = Deno.args;

// init game map variables
const rows = Number(rowsStr);
const cols = Number(colsStr);

// player variables
let playerX = randomInt(1, cols);
let playerY = randomInt(1, rows);

let previousX = playerX;
let previousY = playerY;


// segment struct
class segment {
    x: number;
    y: number;

    constructor(x: number, y: number){
        this.x = x;
        this.y = y;
    }
}

const tailList: segment[] = [];

// init first segment
tailList.push(new segment(playerX,playerY));

// coin variables
let coinX = randomInt(1, cols);
let coinY = randomInt(1, rows);

// game variables
let gameFinished = false;

// init game map
let gameMatrix: string[][] = Array.from({ length: rows+2 }, () => Array(cols+2).fill(' '));
resetMapAndPlacePlayerAndCoin();


// set up to make key arrows work
Deno.stdin.setRaw(true);

const buffer = new Uint8Array(3);

printGameScreen();
while(!gameFinished){
    await IdentifyKeypress();
    resetMapAndPlacePlayerAndCoin();
    printGameScreen();
    checkWin();
}

// restore normal terminal mode
Deno.stdin.setRaw(false);

async function IdentifyKeypress(): Promise<void>{
    while(true) {
        const n = await Deno.stdin.read(buffer);

        if (n === null) break;

        previousX = playerX;
        previousY = playerY;

        if(buffer[0] === 27 && buffer[1] === 91){
            switch (buffer[2]){
                case 65: // up arrow
                    if(playerY > 1){playerY--;updateTail();}
                    break;
                case 66: // down arrow
                    if(playerY < rows){playerY++;updateTail();}
                    break;
                case 67: // Right arrow
                    if(playerX < cols){playerX++;updateTail();}
                    break;
                case 68: // Left arrow
                    if(playerX > 1){playerX--;updateTail();}
                    break;
            }
            break;
        }

        // check for q to quit
        if (buffer[0] === 113){
            gameFinished = true;
            break;
        }
    }
}

function resetMapAndPlacePlayerAndCoin(): void{
    for(let i = 0; i < rows+2; i++){
        for(let j = 0; j < cols+2; j++){
            if(i === 0 || j === 0 || i === rows+1 || j === cols+1){
                gameMatrix[i][j] = '#';
            } else {
                gameMatrix[i][j] = ' ';
            }
        }
    }
    gameMatrix[coinY][coinX] = 'o';
    for(let i = 0; i < tailList.length; i++){
        gameMatrix[tailList[i].y][tailList[i].x] = 'x';
    }
    
}

function printGameScreen(): void{
    clearScreen();
    for(let i = 0; i < rows+2; i++) {
        let row = "";
        for(let j = 0; j < cols+2; j++){
            row += gameMatrix[i][j];
        }
        console.log(row);
    }
}

function clearScreen(): void {
  console.log("\x1b[2J\x1b[H\x1b[?25l");
}

function checkWin(): void{
    if(playerX === coinX && playerY === coinY){
        tailList.push(new segment(previousX,previousY));
        coinX = randomInt(1,cols);
        coinY = randomInt(1,rows);
    }
    
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function updateTail(): void {
  if (tailList.length === 0) return;
  
  // Shift all segments back
  for (let i = tailList.length - 1; i > 0; i--) {
    tailList[i].x = tailList[i - 1].x;
    tailList[i].y = tailList[i - 1].y;
  }
  
  // First segment follows previous player position
  tailList[0].x = playerX;
  tailList[0].y = playerY;
}


