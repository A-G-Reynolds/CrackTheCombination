const TRUE = true;
const FALSE = false;

let currentDifficulty = 1;
let digits = 4;
let maxAttempts = 6;
let tolerance = 3;
let directFlag = TRUE;
let secretCode = [];
let attemptsUsed = 0;
let gameActive = true;
let gameWin = false;
let lastFeedbackSymbols = [];

const slotVisualDiv = document.getElementById('slotVisual');
const attemptDisplaySpan = document.getElementById('attemptDisplay');
const feedbackMsgDiv = document.getElementById('feedbackMsg');
const guessInput = document.getElementById('guessInput');
const submitBtn = document.getElementById('submitGuess');
const resetBtn = document.getElementById('resetGame');
const infoBtn = document.getElementById('infoBtn');
const infoPanel = document.getElementById('infoMsg');
const diffBtns = document.querySelectorAll('[data-diff]');

function generateSolution() {
    const newCombo = [];
    for (let i = 0; i < digits; i++) {
        newCombo.push(Math.floor(Math.random() * 10));
    }
    return newCombo;
}

function setDifficulty(selection) {
    switch (selection) {
        case 1: 
            digits = 4;
            maxAttempts = 6;
            tolerance = 3;
            directFlag = TRUE;
            break;
        case 2: 
            digits= 5;
            maxAttempts = 4;
            tolerance = 2;
            directFlag = TRUE;
            break;
        case 3:
            digits = 6;
            maxAttempts = 3;
            tolerance = 1;
            directFlag = FALSE;
            break;
        default:
            digits = 4;
            maxAttempts = 6;
            tolerance = 3;
            directFlag = TRUE;
        break;
        }

    secretCode = generateSolution();
    attemptsUsed = 0;
    gameActive = true;
    gameWin = false;
    updateUIforNewGame();
}

function updateUIforNewGame() {
    renderSlots();
    attemptDisplaySpan.innerHTML = `Attempt #${attemptsUsed} of ${maxAttempts}`;
    feedbackMsgDiv.innerHTML = `<span style='color: #12951f;'>&#x2605;</span> NEW CODE &#x1f784; MAKE YOUR GUESS <span style='color: #12951f;'>&#x2605;</span>`
    guessInput.value = '';
    guessInput.disabled = false;
    guessInput.focus();
    lastFeedbackSymbols = [];
    submitBtn.disabled = false;
    if (gameWin) submitBtn.disabled = true;
    diffBtns.forEach(btn => {
        const val = parseInt(btn.getAttribute('data-diff'));
        if (val === currentDifficulty) btn.classList.add('active');
        else btn.classList.remove('active');
    });
}
  
function renderSlots() {
    slotVisualDiv.innerHTML = '';
    for (let i = 0; i < digits; i++) {
        const slot = document.createElement('div');
        slot.className = 'slot-placeholder';
        slot.innerHTML = `<span style='color: #12951f; font-weight: bold;'>&#63;</span>`;
        slotVisualDiv.appendChild(slot);
    }
  }
  
function evaluateGuess(guessDigitsArray, secretDigits) {
    const n = digits;
    let iPos = 0;
    let resultSymbols = [];
    while (iPos < n) {
        let guessVal = guessDigitsArray[iPos];
        let secretVal = secretDigits[iPos];
        if (guessVal === secretVal) {
            resultSymbols.push(guessVal.toString());  
            iPos++;
        } else {
            let diff = Math.abs(secretVal - guessVal);
            if (diff <= tolerance) {
                if (directFlag === TRUE) {
                    if (secretVal > guessVal) {
                        resultSymbols.push(`<span style='color: #ffa514;'>&#9650;</span>`);
                    } else {
                        resultSymbols.push(`<span style='color: #ffa514;'>&#9660;</span>`);
                    }
                } else {
                    resultSymbols.push(`<span style='color: #ffe014;'>&#10006;</span>`);
                }
            } else {
                resultSymbols.push(`<span style='color: #ff1414;'>&#10006;</span>`);
            }
            iPos++;
        }
    }
    return resultSymbols;
}
  
function processGuess() {
    if (!gameActive) {
        feedbackMsgDiv.innerHTML = '&#9760; Game over! &#9760; <br> Press NEW GAME ';
        return;
    }
    if (gameWin) {
        feedbackMsgDiv.innerHTML = 'You already cracked the code! Press NEW GAME to play again.';
        return;
    }
    if (attemptsUsed >= maxAttempts) {
        feedbackMsgDiv.innerHTML = `&#9940; No attempts left! You lose! The code was ${secretCode.join('')}. Reset to play again.`;
        gameActive = false;
        submitBtn.disabled = true;
        return;
    }
    
    let rawInput = guessInput.value.trim();
    let digitsOnly = rawInput.replace(/\s/g, '');
    if (digitsOnly.length !== digits) {
        feedbackMsgDiv.innerHTML = `&#9888; ERROR: Enter exactly ${digits} digits.`;
        return;
    }
    for (let ch of digitsOnly) {
        if (ch < '0' || ch > '9') {
            feedbackMsgDiv.innerHTML = `&#9888; ERROR 183: Invalid Input. <br> Only digits are allowed.`;
            return;
        }
    }
    
    let guessArray = [];
    for (let i = 0; i < digitsOnly.length; i++) {
        guessArray.push(parseInt(digitsOnly[i]));
    }
    
    const feedbackSymbols = evaluateGuess(guessArray, secretCode);
    lastFeedbackSymbols = feedbackSymbols;
    attemptsUsed++;
    
    let winCount = 0;
    for (let sym of feedbackSymbols) {
        if (sym.length === 1 && sym <= '9') winCount++;
    }
    let winFlag = (winCount === digits);
    
    let feedbackString = feedbackSymbols.join('  ');
    
    if (winFlag) {
        gameWin = true;
        gameActive = false;
        feedbackMsgDiv.innerHTML = `<span style='color=#12892a;'>&#128975;</span> CONGRATS! <span style='color= #12892a;'>&#128975;</span> <br> YOU CRACKED THE CODE! <br> ${feedbackString}`;
        attemptDisplaySpan.innerHTML = `Attempt #${attemptsUsed} of ${maxAttempts}`;
        attemptDisplaySpan.classList.remove('last-chance');
        submitBtn.disabled = true;
        revealSecret();
        return;
    }

    if (attemptsUsed === maxAttempts - 1) {
        attemptDisplaySpan.innerHTML = `<span style='color: #f6b912;'>&#98888;</span> LAST CHANCE! Attempt #${attemptsUsed+1} of ${maxAttempts}`;
        attemptSpan.classList.add('last-chance');
    } else {
        attemptDisplaySpan.innerHTML = `Attempt #${attemptsUsed} of ${maxAttempts}`;
        attemptDisplaySpan.classList.remove('last-chance');
    }

    if (attemptsUsed >= maxAttempts && !winFlag) {
        gameActive = false;
        submitBtn.disabled = true;
        feedbackMsgDiv.innerHTML = `&#9760; LOSER! <br> The Correct Combination Was: ${secretCode.join('')}<br>Better luck next time.`;
        revealSecret();
        return;
    }
    
    feedbackMsgDiv.innerHTML = `${feedbackString}`;
    guessInput.placeholder = digitsOnly.split('').join(' ');
    guessInput.value = '';
    guessInput.focus();
}
  
function revealSecret() {
    const slots = document.querySelectorAll('.slot-placeholder');
    for (let i = 0; i < digits && i < slots.length; i++) {
        slots[i].textContent = secretCode[i];
        slots[i].style.background = "#1f2a44";
        slots[i].style.color = "#ffda99";
    }
}
  

function resetGame() {
    secretCode = generateSolution();
    attemptsUsed = 0;
    gameActive = true;
    gameWin = false;
    submitBtn.disabled = false;
    renderSlots();
    attemptDisplaySpan.innerHTML = `Attempt #${attemptsUsed} of ${maxAttempts}`;
    attemptDisplaySpan.classList.remove('last-chance');
    feedbackMsgDiv.innerHTML = ' Game reset! New secret code. Make your guess.';
    guessInput.value = '';
    guessInput.disabled = false;
    guessInput.focus();
    infoPanel.classList.remove('visible');
}
  
function switchDifficulty(level) {
    currentDifficulty = level;
    setDifficulty(level);
    attemptDisplaySpan.classList.remove('last-chance');
    let diffText = "";
    if (level === 1) diffText = "EASY GAME";
    else if (level === 2) diffText = "NORMAL GAME";
    else diffText = "HARD GAME";
    feedbackMsgDiv.innerHTML = `&#9860; ${diffText} &#9642; ${digits}-digit code &#9860; <br> Good Luck!`
    infoPanel.classList.remove('visible');
}  
  
function showGameInfo() {
    infoPanel.innerHTML = `
        <strong>CRACK THE COMBINATION - HOW TO PLAY</strong><br>
            Guess the secret code! After each guess, you get feedback number guessed:<br>
             ➤ If the Guessed Digit displays in its place, it was correct!<br>
             ➤ On Game Mode EASY and NORMAL, <span style='color: #ffa514;'>&#9650;</span> -OR- <span style='color: #ffa514;'>&#9660;</span> Indicates if the Guessed Number Should be HIGHER or LOWER!<br>
             ➤ On Game Mode HARD, <span style='color: #ffe014;'>&#10006;</span> Means the Number Was Close!<br>
             ➤ <span style='color: #ff1414;'>&#10006;</span> In Any Game Mode Means the Number Was Wrong!<br>
        <hr style='border: none; border-top: 1px solid #7ab8d4; margin: 10px 0;'>
        on EASY there are 6 attempts to guess a 4 digit code, and the hint occurs when the guessed number is +/- 3 from the correct number.<br>
        <br>on NORMAL there are 4 attempts to guess a 5 digit code, and the hint occurs when the guessed number is +/- 2 from the correct number.<br> 
        <br>on HARD there are 3 chances to guess a 6 digit code, and the hint is given when the guessed number is +/- 1 from the correct number.<br>
        <br>When the Game Mode is Played on HARD, the Hint will Only Indicate When the Guessed Number is Close!<br>
        <strong>Crack the Combination before your chances run out!</strong>
        <hr style='border: none; border-top: 1px solid #7ab8d4; margin: 10px 0;'>
        AUTHOR: A G Reynolds &copy; 2026. For Personal and Educational Use Only.
    `;
    infoPanel.classList.toggle('visible');
}
  
submitBtn.addEventListener('click', () => {
    processGuess();
});
  
guessInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        processGuess();
    }
});
  
resetBtn.addEventListener('click', () => {
    resetGame();
});
  
infoBtn.addEventListener('click', () => {
    showGameInfo();
});
  
diffBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const level = parseInt(btn.getAttribute('data-diff'));
        if (!isNaN(level) && level >= 1 && level <= 3) {
            switchDifficulty(level);
        }
    });
});

setDifficulty(1);
  