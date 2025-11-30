// Multi-Item Comparison Dashboard - JavaScript
// LEARNING GOAL: Building complex data visualization and comparison tools
// CONCEPT: Advanced state management and data processing

// Global State
// CONCEPT: Application State Management
// LEARNING: Track multiple related pieces of data that work together
// DEBUGGING TIP: Use console.log() to inspect these state variables
// Think about: How do these variables work together to create the comparison experience?
let currentComparisonType = '';                    // Which type of items we're comparing
let comparisonItems = [];                         // Names/IDs of items being compared
let comparisonData = [];                          // Full API data for each item
let battleContestants = { contestant1: null, contestant2: null }; // Battle mode selections
let performanceMetrics = {
    apiCalls: [],
    getAverage: function() {
        if (this.apiCalls.length === 0) return 0;
        return this.apiCalls.reduce((a, b) => a + b, 0) / this.apiCalls.length;
    },
    getFastest: function() {
        return this.apiCalls.length > 0 ? Math.min(...this.apiCalls) : 0;
    },
    getSlowest: function() {
        return this.apiCalls.length > 0 ? Math.max(...this.apiCalls) : 0;
    },
    addMetric: function(duration) {
        this.apiCalls.push(duration);
    }
};

// API Configurations
const API_CONFIGS = {
    pokemon: {
        baseUrl: 'https://pokeapi.co/api/v2/pokemon',
        exampleItems: ['pikachu', 'charizard', 'blastoise', 'venusaur', 'lucario'],
        getDisplayName: (data) => data.name.charAt(0).toUpperCase() + data.name.slice(1),
        getImageUrl: (data) => data.sprites.other['official-artwork'].front_default || data.sprites.front_default
    }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeCodeTabs();
    setupEventListeners();
    console.log('🚀 Comparison Dashboard initialized');
});

// Event Listeners
function setupEventListeners() {
    // Enter key support for adding items
    document.getElementById('itemInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addItem();
        }
    });
}

// Code Tab Management
function initializeCodeTabs() {
    const tabButtons = document.querySelectorAll('.code-tab');
    const tabPanels = document.querySelectorAll('.code-panel');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.dataset.tab;

            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));

            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// Comparison Type Selection
async function startComparison(type) {
    currentComparisonType = type;
    comparisonItems = [];
    comparisonData = [];

    // Show dashboard
    document.getElementById('comparisonDashboard').style.display = 'block';
    document.getElementById('dashboardTitle').textContent = getComparisonTitle(type);

    // Setup quick start buttons
    setupQuickStartButtons(type);

    // Load initial examples
    await loadInitialExamples(type);

    // Scroll to dashboard
    document.getElementById('comparisonDashboard').scrollIntoView({ behavior: 'smooth' });
}

function getComparisonTitle(type) {
    const titles = {
        pokemon: '🔴 Pokemon Battle Stats Comparison',
        starwars: '⭐ Star Wars Characters Comparison',
        weather: '🌍 Weather Cities Comparison',
        countries: '🗺️ Country Facts Comparison'
    };
    return titles[type] || 'Comparison Dashboard';
}

function setupQuickStartButtons(type) {
    const container = document.getElementById('quickStartButtons');
    const examples = API_CONFIGS[type].exampleItems.slice(0, 4);

    container.innerHTML = examples.map(item => {
        const displayName = type === 'starwars'
            ? API_CONFIGS.starwars.characterNames[item - 1]
            : item;

        return `<button onclick="addQuickStartItem('${item}')" class="btn btn-outline">${displayName}</button>`;
    }).join('');
}

async function loadInitialExamples(type) {
    const examples = API_CONFIGS[type].exampleItems.slice(0, 2);

    for (const item of examples) {
        await addItemToComparison(item);
    }
}

// Item Management
async function addItem() {
    const input = document.getElementById('itemInput');
    const itemName = input.value.trim();

    if (!itemName) {
        alert('Please enter an item name');
        return;
    }

    // Check for duplicates
    if (comparisonItems.includes(itemName.toLowerCase())) {
        alert('Item already added to comparison');
        return;
    }

    await addItemToComparison(itemName);
    input.value = '';
}

async function addQuickStartItem(item) {
    if (comparisonItems.length >= 6) {
        alert('Maximum 6 items allowed for comparison');
        return;
    }

    await addItemToComparison(item);
}

async function loadRandomItem() {
    const config = API_CONFIGS[currentComparisonType];
    const randomItem = config.exampleItems[Math.floor(Math.random() * config.exampleItems.length)];

    if (!comparisonItems.includes(randomItem.toString().toLowerCase())) {
        await addItemToComparison(randomItem);
    } else {
        // Try another random item
        loadRandomItem();
    }
}

async function addItemToComparison(item) {
    // CONCEPT: Input Validation and Limits
    // LEARNING: Set reasonable limits to prevent performance issues
    // UX PRINCIPLE: Explain limits to users clearly
    if (comparisonItems.length >= 6) {
        alert('Maximum 6 items allowed for comparison');
        return;
    }

    // CONCEPT: User Feedback During Async Operations
    // LEARNING: Always show loading states for network operations
    // DEBUGGING TIP: Check if loading indicators appear and disappear correctly
    showLoading(`Adding ${item} to comparison...`);

    try {
        // TODO 1: Side-by-side API calls (Easy)
        // CONCEPT: API Data Fetching
        // LEARNING: Each comparison item requires a separate API call
        // WATCH OUT: Multiple API calls can slow down the application
        // TASK: Track the start time before fetching data and calculate elapsed time after
        // HINT: Use Date.now() to get the current timestamp in milliseconds
        // SUCCESS CRITERIA: Console logs the fetch duration for each API call
        const data = await fetchWithFallback(currentComparisonType, item);

        // CONCEPT: Parallel Array Management
        // LEARNING: Keep related data synchronized across multiple arrays
        // DEBUGGING TIP: Ensure arrays stay the same length and order
        comparisonItems.push(item.toString().toLowerCase());
        comparisonData.push(data);

        // CONCEPT: UI Updates After Data Changes
        // LEARNING: Update the display whenever the underlying data changes
        // UX PRINCIPLE: Keep the UI in sync with the data state
        renderComparisonGrid();
        updateComparisonStats();
        hideLoading();

    } catch (error) {
        // CONCEPT: Error Handling and User Communication
        // LEARNING: Provide specific error messages to help users understand problems
        hideLoading();
        alert(`Could not find ${item}: ${error.message}`);
    }
}

async function fetchItemData(item) {
    const startTime = Date.now();
    const config = API_CONFIGS[currentComparisonType];
    let url;
    let data;

    try {
        switch (currentComparisonType) {
            case 'pokemon':
                url = `${config.baseUrl}/${item.toLowerCase()}`;
                break;
            case 'starwars':
                // Check if item is a number (ID) or name
                const itemId = isNaN(item) ? 
                    API_CONFIGS.starwars.exampleItems[API_CONFIGS.starwars.characterNames.findIndex(name => 
                        name.toLowerCase() === item.toLowerCase()) + 1] : item;
                url = `${config.baseUrl}/${itemId}`;
                break;
            case 'weather':
                url = `${config.baseUrl}?q=${encodeURIComponent(item)}&appid=${config.apiKey}&units=metric`;
                break;
            case 'countries':
                url = `${config.baseUrl}/${encodeURIComponent(item)}?fullText=true`;
                break;
            default:
                throw new Error('Unknown comparison type');
        }

        const response = await fetch(url);
        const duration = Date.now() - startTime;
        performanceMetrics.addMetric(duration);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        data = await response.json();

        // Normalize data structure
        if (currentComparisonType === 'countries' && Array.isArray(data)) {
            data = data[0]; // Take first result for country search
        } else if (currentComparisonType === 'starwars' && data.result) {
            // Handle SWAPI response format
            data = data.result.properties || data.result;
        }

        return data;
    } catch (error) {
        console.error(`Error fetching ${currentComparisonType} data for ${item}:`, error);
        throw error;
    }
}

async function fetchWithFallback(type, item) {
    try {
        // Try to fetch from API first
        const data = await fetchItemData(item);
        return data;
    } catch (error) {
        console.warn('Using demo data due to API error:', error);
        
        // Try to get from demo data
        const demoItem = item.toString().toLowerCase();
        if (DEMO_DATA[type] && DEMO_DATA[type][demoItem]) {
            return DEMO_DATA[type][demoItem];
        }
        
        // If no demo data available, try to use the first available demo item
        if (DEMO_DATA[type]) {
            const firstDemoKey = Object.keys(DEMO_DATA[type])[0];
            if (firstDemoKey) {
                console.log('Falling back to first available demo data for', type);
                return DEMO_DATA[type][firstDemoKey];
            }
        }
        
        // If no demo data available, rethrow the error
        throw new Error(`No data available for ${item} and no demo data found.`);
    }
}

function removeItem(index) {
    comparisonItems.splice(index, 1);
    comparisonData.splice(index, 1);

    renderComparisonGrid();
    updateComparisonStats();

    // Reset battle contestants if they were removed
    if (battleContestants.contestant1 === index || battleContestants.contestant2 === index) {
        battleContestants = { contestant1: null, contestant2: null };
        updateBattleMode();
    }
}

function clearAllItems() {
    if (comparisonItems.length === 0) {
        return;
    }

    if (confirm('Are you sure you want to clear all items?')) {
        comparisonItems = [];
        comparisonData = [];
        battleContestants = { contestant1: null, contestant2: null };

        renderComparisonGrid();
        updateComparisonStats();
        updateBattleMode();
    }
}

// Grid Rendering
function renderComparisonGrid() {
    const grid = document.getElementById('comparisonGrid');

    if (comparisonData.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📊</div>
                <h3>Start Your Comparison</h3>
                <p>Add items using the form above to begin comparing</p>
                <div class="quick-start">
                    <h4>Quick Start Examples:</h4>
                    <div id="quickStartButtons" class="quick-start-buttons">
                        ${document.getElementById('quickStartButtons').innerHTML}
                    </div>
                </div>
            </div>
        `;
        return;
    }

    grid.innerHTML = comparisonData.map((item, index) =>
        generateItemCard(item, index)
    ).join('');

    // Show comparison stats if we have items
    updateComparisonStats();
}

// Render Pokémon card
function generateItemCard(item, index) {
    if (!item) return '';
    return generatePokemonCard(item, index);
}

function generatePokemonCard(pokemon, index) {
    const stats = pokemon.stats || [];
    const types = (pokemon.types || []).map(t => t.type?.name || 'unknown');
    const imageUrl = pokemon.sprites?.other?.['official-artwork']?.front_default || pokemon.sprites?.front_default || 'default.png';
    
    // Helper function to get stat value with fallback
    const getStatValue = (statName) => {
        const stat = stats.find(s => s.stat?.name === statName);
        return stat ? stat.base_stat : 0;
    };

    return `
        <div class="item-card pokemon-card" data-index="${index}">
            <div class="item-header">
                <h3>${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}</h3>
                <button class="remove-btn" onclick="removeItem(${index})" title="Remove from comparison">×</button>
            </div>
            <div class="item-content">
                <div class="pokemon-image">
                    <img src="${imageUrl}" alt="${pokemon.name}" 
                         onerror="this.src='https://via.placeholder.com/200?text=No+Image'"
                         class="pokemon-sprite">
                    <div class="pokemon-types">
                        ${types.map(type => 
                            `<span class="type-badge type-${type.toLowerCase().trim()}">
                                ${type.trim()}
                            </span>`
                        ).join('')}
                    </div>
                </div>
                <div class="pokemon-stats">
                    <div class="stat-item">
                        <span class="stat-label">HP</span>
                        <div class="stat-bar">
                            <div class="stat-fill" style="width: ${getStatValue('hp')}%;"></div>
                            <span class="stat-value">${getStatValue('hp')}</span>
                        </div>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Attack</span>
                        <div class="stat-bar">
                            <div class="stat-fill" style="width: ${getStatValue('attack')}%;"></div>
                            <span class="stat-value">${getStatValue('attack')}</span>
                        </div>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Defense</span>
                        <div class="stat-bar">
                            <div class="stat-fill" style="width: ${getStatValue('defense')}%;"></div>
                            <span class="stat-value">${getStatValue('defense')}</span>
                        </div>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Sp. Atk</span>
                        <div class="stat-bar">
                            <div class="stat-fill" style="width: ${getStatValue('special-attack')}%;"></div>
                            <span class="stat-value">${getStatValue('special-attack')}</span>
                        </div>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Sp. Def</span>
                        <div class="stat-bar">
                            <div class="stat-fill" style="width: ${getStatValue('special-defense')}%;"></div>
                            <span class="stat-value">${getStatValue('special-defense')}</span>
                        </div>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Speed</span>
                        <div class="stat-bar">
                            <div class="stat-fill" style="width: ${getStatValue('speed')}%;"></div>
                            <span class="stat-value">${getStatValue('speed')}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div class="pokemon-actions">
                <button class="battle-btn" onclick="selectForBattle(${index})">
                    ⚔️ Select for Battle
                </button>
                <div class="pokemon-id">#${pokemon.id.toString().padStart(3, '0')}</div>
            </div>
        </div>
    `;
}

function removeItem(index) {
    comparisonItems.splice(index, 1);
    comparisonData.splice(index, 1);

    renderComparisonGrid();
    updateComparisonStats();

    // Reset battle contestants if they were removed
    if (battleContestants.contestant1 === index || battleContestants.contestant2 === index) {
        battleContestants = { contestant1: null, contestant2: null };
        updateBattleMode();
    }
}

function clearAllItems() {
    if (comparisonItems.length === 0) {
        return;
    }

    if (confirm('Are you sure you want to clear all items?')) {
        comparisonItems = [];
        comparisonData = [];
        battleContestants = { contestant1: null, contestant2: null };

        renderComparisonGrid();
        updateComparisonStats();
        updateBattleMode();
    }
}

function updateComparisonStats() {
    const statsDiv = document.getElementById('comparisonStats');

    // Show/hide comparison stats
    if (comparisonData.length < 2) {
        if (statsDiv) statsDiv.style.display = 'none';
        return;
    }

    if (statsDiv) {
        statsDiv.style.display = 'block';
        const stats = generateComparisonStats();
        const statsContent = document.getElementById('statsContent');
        
        if (statsContent) {
            statsContent.innerHTML = stats.map(stat => `
                <div class="stat-card">
                    <h4>${stat.title}</h4>
                    <div class="stat-highlight">${stat.value}</div>
                    <p>${stat.description}</p>
                </div>
            `).join('');
        }
    }
}

function generateComparisonStats() {
    const stats = [];

    stats.push({
        title: '📊 Total Items',
        value: comparisonData.length,
        description: 'Items in comparison'
    });

    return [...stats, ...generatePokemonStats()];
}

function generatePokemonStats() {
    const attacks = comparisonData.map(p => getStatValue(p, 'attack'));
    const defenses = comparisonData.map(p => getStatValue(p, 'defense'));
    const speeds = comparisonData.map(p => getStatValue(p, 'speed'));

    const strongestAttacker = comparisonData[attacks.indexOf(Math.max(...attacks))];
    const strongestDefender = comparisonData[defenses.indexOf(Math.max(...defenses))];
    const fastest = comparisonData[speeds.indexOf(Math.max(...speeds))];

    return [
        {
            title: '⚔️ Strongest Attacker',
            value: strongestAttacker.name,
            description: `Attack: ${Math.max(...attacks)}`
        },
        {
            title: '🛡️ Best Defender',
            value: strongestDefender.name,
            description: `Defense: ${Math.max(...defenses)}`
        },
        {
            title: '💨 Fastest',
            value: fastest.name,
            description: `Speed: ${Math.max(...speeds)}`
        }
    ];
}

function getStatValue(pokemon, statName) {
    const stat = pokemon.stats.find(s => s.stat.name === statName);
    return stat ? stat.base_stat : 0;
}

function selectForBattle(index) {
    if (!battleContestants.contestant1) {
        battleContestants.contestant1 = index;
    } else if (!battleContestants.contestant2 && index !== battleContestants.contestant1) {
        battleContestants.contestant2 = index;
    } else {
        // Reset and select new contestant
        battleContestants = { contestant1: index, contestant2: null };
    }

    updateBattleMode();
}

function updateBattleMode() {
    const battleDiv = document.getElementById('battleMode');

    if (comparisonData.length < 2) {
        battleDiv.style.display = 'none';
        return;
    }

    battleDiv.style.display = 'block';

    const contestant1Div = document.getElementById('contestant1');
    const contestant2Div = document.getElementById('contestant2');

    if (battleContestants.contestant1 !== null) {
        const contestant = comparisonData[battleContestants.contestant1];
        contestant1Div.innerHTML = `
            <h4>${contestant.name}</h4>
            <p>Ready for battle!</p>
        `;
        contestant1Div.classList.add('selected');
    } else {
        contestant1Div.innerHTML = '<h4>Select First Contestant</h4>';
        contestant1Div.classList.remove('selected');
    }

    if (battleContestants.contestant2 !== null) {
        const contestant = comparisonData[battleContestants.contestant2];
        contestant2Div.innerHTML = `
            <h4>${contestant.name}</h4>
            <p>Ready for battle!</p>
        `;
        contestant2Div.classList.add('selected');
    } else {
        contestant2Div.innerHTML = '<h4>Select Second Contestant</h4>';
        contestant2Div.classList.remove('selected');
    }
}

function startBattle() {
    if (battleContestants.contestant1 === null || battleContestants.contestant2 === null) {
        alert('Please select two contestants for battle');
        return;
    }

    const contestant1 = comparisonData[battleContestants.contestant1];
    const contestant2 = comparisonData[battleContestants.contestant2];

    const results = generateBattleResults(contestant1, contestant2);
    document.getElementById('battleResults').innerHTML = results;
}

// Generate Pokémon battle results
function generateBattleResults(contestant1, contestant2) {
    if (!contestant1 || !contestant2) return '<p>Please select two Pokémon to battle!</p>';
    return generatePokemonBattle(contestant1, contestant2);
}

function generatePokemonBattle(pokemon1, pokemon2) {
    const p1Attack = getStatValue(pokemon1, 'attack');
    const p1Defense = getStatValue(pokemon1, 'defense');
    const p1Speed = getStatValue(pokemon1, 'speed');

    const p2Attack = getStatValue(pokemon2, 'attack');
    const p2Defense = getStatValue(pokemon2, 'defense');
    const p2Speed = getStatValue(pokemon2, 'speed');

    const p1Score = p1Attack + p1Defense + p1Speed;
    const p2Score = p2Attack + p2Defense + p2Speed;

    const winner = p1Score > p2Score ? pokemon1 : pokemon2;
    const winnerScore = Math.max(p1Score, p2Score);

    return `
        <h4>⚔️ Battle Results</h4>
        <p><strong>Winner:</strong> ${winner.name} (Total Score: ${winnerScore})</p>
        <div style="margin-top: 15px;">
            <p>${pokemon1.name}: Attack ${p1Attack} + Defense ${p1Defense} + Speed ${p1Speed} = ${p1Score}</p>
            <p>${pokemon2.name}: Attack ${p2Attack} + Defense ${p2Defense} + Speed ${p2Speed} = ${p2Score}</p>
        </div>
    `;
}

function generateCharacterBattle(char1, char2) {
    const height1 = parseFloat(char1.height) || 0;
    const mass1 = parseFloat(char1.mass) || 0;
    const height2 = parseFloat(char2.height) || 0;
    const mass2 = parseFloat(char2.mass) || 0;

    const score1 = height1 + mass1;
    const score2 = height2 + mass2;

    const winner = score1 > score2 ? char1 : char2;

    return `
        <h4>⭐ Character Showdown</h4>
        <p><strong>Physical Superiority:</strong> ${winner.name}</p>
        <div style="margin-top: 15px;">
            <p>${char1.name}: Height ${char1.height}cm + Mass ${char1.mass}kg</p>
            <p>${char2.name}: Height ${char2.height}cm + Mass ${char2.mass}kg</p>
        </div>
    `;
}

function generateWeatherBattle(weather1, weather2) {
    const score1 = weather1.main.temp + (weather1.main.humidity / 10);
    const score2 = weather2.main.temp + (weather2.main.humidity / 10);

    const winner = score1 > score2 ? weather1 : weather2;

    return `
        <h4>🌤️ Weather Showdown</h4>
        <p><strong>Better Weather:</strong> ${winner.name}</p>
        <div style="margin-top: 15px;">
            <p>${weather1.name}: ${Math.round(weather1.main.temp)}°C, ${weather1.main.humidity}% humidity</p>
            <p>${weather2.name}: ${Math.round(weather2.main.temp)}°C, ${weather2.main.humidity}% humidity</p>
        </div>
    `;
}

function generateCountryBattle(country1, country2) {
    const pop1 = country1.population || 0;
    const area1 = country1.area || 0;
    const pop2 = country2.population || 0;
    const area2 = country2.area || 0;

    const score1 = (pop1 / 1000000) + (area1 / 10000);
    const score2 = (pop2 / 1000000) + (area2 / 10000);

    const winner = score1 > score2 ? country1 : country2;

    return `
        <h4>🗺️ Country Face-off</h4>
        <p><strong>Overall Larger:</strong> ${winner.name.common}</p>
        <div style="margin-top: 15px;">
            <p>${country1.name.common}: ${pop1.toLocaleString()} people, ${area1.toLocaleString()} km²</p>
            <p>${country2.name.common}: ${pop2.toLocaleString()} people, ${area2.toLocaleString()} km²</p>
        </div>
    `;
}

// Utility Functions
function getStatValue(pokemon, statName) {
    const stat = pokemon.stats.find(s => s.stat.name === statName);
    return stat ? stat.base_stat : 0;
}

function showLoading(message) {
    document.getElementById('loadingStatus').textContent = message;
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

function closeDashboard() {
    document.getElementById('comparisonDashboard').style.display = 'none';
    currentComparisonType = '';
    comparisonItems = [];
    comparisonData = [];
    battleContestants = { contestant1: null, contestant2: null };
}

function exportComparison() {
    if (comparisonData.length === 0) {
        alert('No data to export');
        return;
    }

    const exportData = {
        type: currentComparisonType,
        items: comparisonItems,
        data: comparisonData,
        exported: new Date().toISOString(),
        stats: generateComparisonStats()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentComparisonType}-comparison-${Date.now()}.json`;
    a.click();

    URL.revokeObjectURL(url);
}

// Demo data for offline testing
const DEMO_DATA = {
    pokemon: {
        pikachu: {
            id: 25,
            name: 'pikachu',
            sprites: { 
                front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
                other: {
                    'official-artwork': {
                        front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png'
                    }
                }
            },
            types: [{ type: { name: 'electric' } }],
            stats: [
                { stat: { name: 'hp' }, base_stat: 35 },
                { stat: { name: 'attack' }, base_stat: 55 },
                { stat: { name: 'defense' }, base_stat: 40 },
                { stat: { name: 'special-attack' }, base_stat: 50 },
                { stat: { name: 'special-defense' }, base_stat: 50 },
                { stat: { name: 'speed' }, base_stat: 90 }
            ]
        },
        charizard: {
            id: 6,
            name: 'charizard',
            sprites: { 
                front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/6.png',
                other: {
                    'official-artwork': {
                        front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png'
                    }
                }
            },
            types: [
                { type: { name: 'fire' } },
                { type: { name: 'flying' } }
            ],
            stats: [
                { stat: { name: 'hp' }, base_stat: 78 },
                { stat: { name: 'attack' }, base_stat: 84 },
                { stat: { name: 'defense' }, base_stat: 78 },
                { stat: { name: 'special-attack' }, base_stat: 109 },
                { stat: { name: 'special-defense' }, base_stat: 85 },
                { stat: { name: 'speed' }, base_stat: 100 }
            ]
        }
    },
    starwars: {
        1: {
            name: 'Luke Skywalker',
            height: '172',
            mass: '77',
            hair_color: 'blond',
            skin_color: 'fair',
            eye_color: 'blue',
            birth_year: '19BBY',
            gender: 'male'
        },
        4: {
            name: 'Darth Vader',
            height: '202',
            mass: '136',
            hair_color: 'none',
            skin_color: 'white',
            eye_color: 'yellow',
            birth_year: '41.9BBY',
            gender: 'male'
        }
    },
    weather: {
        london: {
            name: 'London',
            sys: { country: 'GB' },
            main: {
                temp: 15.5,
                feels_like: 14.2,
                temp_min: 14,
                temp_max: 17,
                pressure: 1012,
                humidity: 72
            },
            weather: [
                {
                    id: 803,
                    main: 'Clouds',
                    description: 'broken clouds',
                    icon: '04d'
                }
            ],
            wind: {
                speed: 4.1,
                deg: 230
            }
        }
    },
    countries: {
        'united states': {
            name: {
                common: 'United States',
                official: 'United States of America'
            },
            tld: ['.us'],
            cca2: 'US',
            ccn3: '840',
            cca3: 'USA',
            cioc: 'USA',
            independent: true,
            status: 'officially-assigned',
            unMember: true,
            currencies: {
                USD: {
                    name: 'United States dollar',
                    symbol: '\u0026#36;'
                }
            },
            capital: ['Washington, D.C.'],
            altSpellings: ['US', 'USA', 'United States of America'],
            region: 'Americas',
            subregion: 'North America',
            languages: {
                eng: 'English'
            },
            latlng: [38, -97],
            landlocked: false,
            borders: ['CAN', 'MEX'],
            area: 9372610,
            flag: '🇺🇸',
            population: 329484123,
            flags: {
                png: 'https://flagcdn.com/w320/us.png',
                svg: 'https://flagcdn.com/us.svg'
            }
        }
    }
};

// Add a function to use demo data when offline
async function fetchWithFallback(type, item) {
    try {
        // First check if we have demo data for this item
        const demoItemKey = typeof item === 'string' ? item.toLowerCase() : item.toString();
        if (DEMO_DATA[type] && DEMO_DATA[type][demoItemKey]) {
            console.log('Using demo data for', type, item);
            return DEMO_DATA[type][demoItemKey];
        }
        
        // If no demo data, try to fetch from API
        try {
            const data = await fetchItemData(item);
            return data;
        } catch (apiError) {
            console.warn('API fetch failed, checking for any demo data:', apiError);
            
            // If no specific demo data, try to use the first available demo item
            if (DEMO_DATA[type]) {
                const firstDemoKey = Object.keys(DEMO_DATA[type])[0];
                if (firstDemoKey) {
                    console.log('Falling back to first available demo data for', type);
                    return DEMO_DATA[type][firstDemoKey];
                }
            }
            
            throw apiError; // Re-throw if no demo data available
        }
    } catch (error) {
        console.error('Error in fetchWithFallback:', error);
        throw new Error(`Could not load data for ${item}: ${error.message}`);
    }
}

// Global function exports
window.startComparison = startComparison;
window.addItem = addItem;
window.addQuickStartItem = addQuickStartItem;
window.loadRandomItem = loadRandomItem;
window.removeItem = removeItem;
window.clearAllItems = clearAllItems;
window.selectForBattle = selectForBattle;
window.startBattle = startBattle;
window.closeDashboard = closeDashboard;
window.exportComparison = exportComparison;