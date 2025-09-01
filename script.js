// --- CONFIGURAÇÕES INICIAIS ---
const GRID_SIZE = 30; // Tamanho do nosso grid (30x30 células)
const gridContainer = document.getElementById('grid-container');
const generationCounterElement = document.getElementById('generation-counter'); // NOVO


// Representa o estado do nosso grid. 0 = morta, 1 = viva
let grid = createEmptyGrid(); 
let intervalId = null; // Para controlar a animação (iniciar/parar)
let generationCount = 0; // NOVO: Nossa variável para contar as gerações

// Configura o CSS do grid-container para ter o número certo de colunas
gridContainer.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 1fr)`;

// --- LÓGICA PRINCIPAL ---

// Função para criar um grid vazio (matriz 2D) preenchido com 0s
function createEmptyGrid() {
    return new Array(GRID_SIZE).fill(null)
        .map(() => new Array(GRID_SIZE).fill(0));
}

// Função para preencher o grid com um estado inicial vazio (todas as células mortas)
function initializeGrid() {
    grid = createEmptyGrid(); // Volta o grid para todas as células mortas
}

// Nova função para gerar um padrão aleatório no grid
function randomizeGrid() {
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            grid[row][col] = Math.random() < 0.3 ? 1 : 0; // 30% de chance de ser viva
        }
    }
}

// Função para desenhar o grid na tela (HTML) com base na nossa matriz 'grid'
function drawGrid() {
    gridContainer.innerHTML = ''; // Limpa o grid antigo antes de desenhar o novo
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            // Armazena a posição da célula nos atributos data
            cell.dataset.row = row; 
            cell.dataset.col = col;

            if (grid[row][col] === 1) {
                cell.classList.add('alive');
            }
            
            // Adiciona o evento de clique para alternar o estado da célula
            cell.addEventListener('click', toggleCellState); 
            
            gridContainer.appendChild(cell);
        }
    }
}

// NOVA FUNÇÃO
function updateGenerationCounterDisplay() {
    generationCounterElement.textContent = `Geração: ${generationCount}`;
}

// Função para alternar o estado de uma célula (morta <-> viva)
function toggleCellState(event) {
    // Pega a linha e coluna da célula clicada através dos atributos data
    const row = parseInt(event.target.dataset.row);
    const col = parseInt(event.target.dataset.col);

    // Alterna o estado na nossa matriz 'grid'
    grid[row][col] = 1 - grid[row][col]; // Se for 0 vira 1, se for 1 vira 0

    // Atualiza a aparência da célula no HTML
    event.target.classList.toggle('alive'); 
}

// A função mais importante: calcula a próxima geração do Jogo da Vida
function computeNextGeneration() {
    const nextGrid = createEmptyGrid();

    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            const liveNeighbors = countLiveNeighbors(row, col);
            const currentCellState = grid[row][col];

            // Aplicando as regras do Jogo da Vida de Conway
            if (currentCellState === 1 && (liveNeighbors < 2 || liveNeighbors > 3)) {
                // 1. Célula viva com menos de 2 ou mais de 3 vizinhos vivos morre
                nextGrid[row][col] = 0;
            } else if (currentCellState === 0 && liveNeighbors === 3) {
                // 2. Célula morta com exatamente 3 vizinhos vivos se torna viva
                nextGrid[row][col] = 1;
            } else {
                // 3. Nos outros casos, a célula mantém seu estado
                nextGrid[row][col] = currentCellState;
            }
        }
    }

    grid = nextGrid; // Atualiza o grid principal com a nova geração calculada
}

// Função para contar quantos vizinhos vivos uma célula tem
function countLiveNeighbors(row, col) {
    let count = 0;
    // Percorre todos os 8 vizinhos (incluindo diagonais - Vizinhança de Moore)
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            if (i === 0 && j === 0) {
                continue; // Pula a própria célula
            }

            // --- Mágica da Condição de Contorno Periódica ---
            // Se o vizinho estiver fora do grid, ele "dá a volta" para o outro lado
            const neighborRow = (row + i + GRID_SIZE) % GRID_SIZE;
            const neighborCol = (col + j + GRID_SIZE) % GRID_SIZE;

            count += grid[neighborRow][neighborCol];
        }
    }
    return count;
}

// Função que roda a cada passo da simulação (versão aprimorada)
function simulationStep() {
    // 1. Calcula e desenha a próxima geração, como antes
    computeNextGeneration();
    drawGrid();

    // 2. Verifica se ainda existe alguma célula viva no tabuleiro
    let isAnyCellAlive = false;
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (grid[row][col] === 1) {
                isAnyCellAlive = true;
                break;
            }
        }
        if (isAnyCellAlive) {
            break;
        }
    }

    // 3. Decide o que fazer com base na verificação
    if (isAnyCellAlive) {
        // Se houver células vivas, o jogo continua normalmente
        generationCount++;
        updateGenerationCounterDisplay();
    } else {
        // Se NENHUMA célula viva foi encontrada, o jogo para.
        clearInterval(intervalId);
        intervalId = null;
    }
}

// --- CONTROLES DOS BOTÕES ---

const startButton = document.getElementById('start-button');
const stopButton = document.getElementById('stop-button');
const resetButton = document.getElementById('reset-button'); // Agora é para LIMPAR
const randomizeButton = document.getElementById('randomize-button'); // Novo botão

startButton.addEventListener('click', () => {
    if (intervalId === null) { 
        // Se estávamos parados, uma nova simulação vai começar
        generationCount = 0; // Zera o contador para o novo início
        updateGenerationCounterDisplay();
        intervalId = setInterval(simulationStep, 100);
    }
});

stopButton.addEventListener('click', () => {
    clearInterval(intervalId);
    intervalId = null;
});

resetButton.addEventListener('click', () => { // Botão Limpar
    clearInterval(intervalId);
    intervalId = null;
    initializeGrid();
    drawGrid();
    generationCount = 0; // Zera o contador
    updateGenerationCounterDisplay(); // Atualiza na tela
});

randomizeButton.addEventListener('click', () => { // Botão Aleatório
    clearInterval(intervalId);
    intervalId = null;
    randomizeGrid();
    drawGrid();
    generationCount = 0; // Zera o contador
    updateGenerationCounterDisplay(); // Atualiza na tela
});

// --- INICIALIZAÇÃO ---
// Quando a página carregar, cria um grid VAZIO e o desenha pela primeira vez.
initializeGrid(); // Inicia com grid vazio para o usuário desenhar
drawGrid();