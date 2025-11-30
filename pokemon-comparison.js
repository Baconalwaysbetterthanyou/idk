// Pokemon Comparison Dashboard
// A modern, interactive dashboard for comparing Pokemon stats

// Global state
let pokemonList = [];
let comparisonData = [];
let battleContestants = { contestant1: null, contestant2: null };

// DOM Elements
const comparisonGrid = document.getElementById('comparisonGrid');
const addPokemonInput = document.getElementById('addPokemonInput');
const addPokemonBtn = document.getElementById('addPokemonBtn');
const randomPokemonBtn = document.getElementById('randomPokemonBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const battleSection = document.getElementById('battleSection');
const battleResult = document.getElementById('battleResult');
const statsSection = document.getElementById('statsSection');

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', () => {
    // Load sample Pokemon on startup
    loadSamplePokemon();
    
    // Add event listeners
    addPokemonBtn.addEventListener('click', addPokemon);
    randomPokemonBtn.addEventListener('click', addRandomPokemon);
    clearAllBtn.addEventListener('click', clearAllPokemon);
    addPokemonInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addPokemon();
    });
});

// Load sample Pokemon
async function loadSamplePokemon() {
    const samplePokemon = ['pikachu', 'charizard', 'blastoise', 'venusaur', 'lucario'];
    
    try {
        showLoading('Loading sample Pokemon...');
        const results = await Promise.all(
            samplePokemon.map(name => fetchPokemonData(name))
        );
        
        comparisonData = results.filter(p => p);
        renderComparison();
    } catch (error) {
        console.error('Error loading sample Pokemon:', error);
        alert('Failed to load sample Pokemon. Please try again.');
    } finally {
        hideLoading();
    }
}

// Add a Pokemon by name
async function addPokemon() {
    const pokemonName = addPokemonInput.value.trim().toLowerCase();
    
    if (!pokemonName) {
        alert('Please enter a Pokemon name');
        return;
    }
    
    if (comparisonData.some(p => p.name === pokemonName)) {
        alert(`${pokemonName} is already in the comparison!`);
        return;
    }
    
    try {
        showLoading(`Adding ${pokemonName}...`);
        const pokemon = await fetchPokemonData(pokemonName);
        
        if (pokemon) {
            comparisonData.push(pokemon);
            addPokemonInput.value = '';
            renderComparison();
        }
    } catch (error) {
        console.error(`Error adding ${pokemonName}:`, error);
        alert(`Could not find Pokemon: ${pokemonName}`);
    } finally {
        hideLoading();
    }
}

// Add a random Pokemon
async function addRandomPokemon() {
    try {
        showLoading('Finding a random Pokemon...');
        const randomId = Math.floor(Math.random() * 898) + 1; // There are 898 Pokemon in the PokeAPI
        const pokemon = await fetchPokemonData(randomId);
        
        if (pokemon) {
            if (comparisonData.some(p => p.name === pokemon.name)) {
                alert(`${pokemon.name} is already in the comparison!`);
                return;
            }
            
            comparisonData.push(pokemon);
            renderComparison();
        }
    } catch (error) {
        console.error('Error adding random Pokemon:', error);
        alert('Failed to add random Pokemon. Please try again.');
    } finally {
        hideLoading();
    }
}

// Fetch Pokemon data from PokeAPI
async function fetchPokemonData(identifier) {
    try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${identifier}`);
        
        if (!response.ok) {
            throw new Error('Pokemon not found');
        }
        
        const data = await response.json();
        
        // Process and return the Pokemon data
        return {
            id: data.id,
            name: data.name,
            types: data.types.map(t => ({
                slot: t.slot,
                type: { name: t.type.name }
            })),
            stats: data.stats.map(stat => ({
                base_stat: stat.base_stat,
                stat: { name: stat.stat.name }
            })),
            sprites: {
                front_default: data.sprites.front_default,
                other: {
                    'official-artwork': {
                        front_default: data.sprites.other['official-artwork']?.front_default
                    }
                }
            },
            height: data.height,
            weight: data.weight
        };
    } catch (error) {
        console.error(`Error fetching Pokemon ${identifier}:`, error);
        throw error;
    }
}

// Remove a Pokemon from the comparison
function removePokemon(index) {
    comparisonData.splice(index, 1);
    renderComparison();
}

// Clear all Pokemon
function clearAllPokemon() {
    if (confirm('Are you sure you want to clear all Pokemon?')) {
        comparisonData = [];
        battleContestants = { contestant1: null, contestant2: null };
        renderComparison();
    }
}

// Render the comparison view
function renderComparison() {
    if (comparisonData.length === 0) {
        comparisonGrid.innerHTML = '<div class="empty-state">Add some Pokemon to compare!</div>';
        battleSection.style.display = 'none';
        statsSection.style.display = 'none';
        return;
    }
    
    // Render Pokemon cards
    comparisonGrid.innerHTML = comparisonData.map((pokemon, index) => generatePokemonCard(pokemon, index)).join('');
    
    // Update battle section
    updateBattleSection();
    
    // Update stats section
    updateStatsSection();
    
    // Show/hide sections
    battleSection.style.display = comparisonData.length >= 2 ? 'block' : 'none';
    statsSection.style.display = 'block';
}

// Generate HTML for a Pokemon card
function generatePokemonCard(pokemon, index) {
    const types = pokemon.types.map(t => t.type.name).join(', ');
    const imageUrl = pokemon.sprites.other?.['official-artwork']?.front_default || 
                    pokemon.sprites.front_default || 
                    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png';
    
    return `
        <div class="pokemon-card" data-index="${index}">
            <div class="pokemon-header">
                <h3>${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}</h3>
                <button class="remove-btn" onclick="removePokemon(${index})" title="Remove from comparison">×</button>
            </div>
            <div class="pokemon-image">
                <img src="${imageUrl}" alt="${pokemon.name}" loading="lazy">
                <div class="pokemon-id">#${pokemon.id.toString().padStart(3, '0')}</div>
            </div>
            <div class="pokemon-types">
                ${pokemon.types.map(t => 
                    `<span class="type-badge type-${t.type.name}">${t.type.name}</span>`
                ).join('')}
            </div>
            <div class="pokemon-stats">
                ${['hp', 'attack', 'defense', 'speed'].map(stat => {
                    const statValue = getStatValue(pokemon, stat);
                    return `
                        <div class="stat-row">
                            <span class="stat-label">${stat.charAt(0).toUpperCase() + stat.slice(1)}:</span>
                            <div class="stat-bar">
                                <div class="stat-fill" style="width: ${(statValue / 255) * 100}%;"></div>
                                <span class="stat-value">${statValue}</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
            <button class="battle-btn" onclick="selectForBattle(${index})">
                ${battleContestants.contestant1 === index || battleContestants.contestant2 === index ? 'Selected' : 'Select for Battle'}
            </button>
        </div>
    `;
}

// Get a stat value for a Pokemon
function getStatValue(pokemon, statName) {
    const stat = pokemon.stats.find(s => s.stat.name === statName);
    return stat ? stat.base_stat : 0;
}

// Update the battle section
function updateBattleSection() {
    const { contestant1, contestant2 } = battleContestants;
    const startBattleBtn = document.getElementById('startBattleBtn');
    
    if (contestant1 !== null && contestant2 !== null) {
        startBattleBtn.disabled = false;
    } else {
        startBattleBtn.disabled = true;
    }
    
    battleResult.innerHTML = '';
}

// Update the stats section
function updateStatsSection() {
    if (comparisonData.length < 2) {
        statsSection.innerHTML = '<p>Add more Pokemon to see comparison stats</p>';
        return;
    }
    
    const stats = ['hp', 'attack', 'defense', 'speed'];
    
    // Calculate team totals
    const teamTotals = comparisonData.reduce((acc, pokemon) => {
        stats.forEach(stat => {
            acc[stat] = (acc[stat] || 0) + getStatValue(pokemon, stat);
        });
        return acc;
    }, {});
    
    // Find strongest in each category
    const strongest = {};
    stats.forEach(stat => {
        const values = comparisonData.map((p, i) => ({
            index: i,
            name: p.name,
            value: getStatValue(p, stat),
            type: p.types[0]?.type?.name || 'normal'
        }));
        values.sort((a, b) => b.value - a.value);
        strongest[stat] = values[0];
    });
    
    // Calculate team type coverage
    const typeCoverage = {};
    comparisonData.forEach(pokemon => {
        pokemon.types.forEach(type => {
            const typeName = type?.type?.name || 'normal';
            typeCoverage[typeName] = (typeCoverage[typeName] || 0) + 1;
        });
    });
    
    const topTypes = Object.entries(typeCoverage)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([type]) => type);
    
    // Render stats
    statsSection.innerHTML = `
        <div class="stats-container">
            <div class="stat-section">
                <h4>🏆 Team Stats</h4>
                ${stats.map(stat => `
                    <div class="stat-row">
                        <span class="stat-label">Total ${stat.charAt(0).toUpperCase() + stat.slice(1)}:</span>
                        <span class="stat-value">${teamTotals[stat]}</span>
                    </div>
                `).join('')}
            </div>
            
            <div class="stat-section">
                <h4>🌟 Top Performers</h4>
                ${Object.entries(strongest).map(([stat, {name, value, type}]) => `
                    <div class="stat-row">
                        <span class="stat-label">Best ${stat}:</span>
                        <span class="stat-value">
                            <span class="type-badge type-${type}">${name}</span> (${value})
                        </span>
                    </div>
                `).join('')}
            </div>
            
            <div class="stat-section">
                <h4>🛡️ Team Coverage</h4>
                <div class="type-coverage">
                    ${topTypes.map(type => `
                        <span class="type-badge type-${type}">${type}</span>
                    `).join('')}
                </div>
                <div class="team-size">Team of ${comparisonData.length} Pokémon</div>
            </div>
        </div>
    `;
}

// Select a Pokemon for battle
function selectForBattle(index) {
    if (battleContestants.contestant1 === index) {
        battleContestants.contestant1 = null;
    } else if (battleContestants.contestant2 === index) {
        battleContestants.contestant2 = null;
    } else if (battleContestants.contestant1 === null) {
        battleContestants.contestant1 = index;
    } else if (battleContestants.contestant2 === null) {
        battleContestants.contestant2 = index;
    } else {
        alert('You can only select two Pokemon for battle');
        return;
    }
    
    renderComparison();
}

// Start a battle between two Pokemon
async function startBattle() {
    const { contestant1, contestant2 } = battleContestants;
    
    if (contestant1 === null || contestant2 === null) {
        alert('Please select two Pokemon to battle');
        return;
    }
    
    const pokemon1 = comparisonData[contestant1];
    const pokemon2 = comparisonData[contestant2];
    
    // Simple battle logic (you can enhance this with type advantages, etc.)
    const score1 = calculateBattleScore(pokemon1);
    const score2 = calculateBattleScore(pokemon2);
    
    let result;
    if (score1 > score2) {
        result = `${pokemon1.name} wins!`;
    } else if (score2 > score1) {
        result = `${pokemon2.name} wins!`;
    } else {
        result = "It's a tie!";
    }
    
    battleResult.innerHTML = `
        <div class="battle-result">
            <h3>🏆 Battle Result</h3>
            <p>${pokemon1.name} vs ${pokemon2.name}</p>
            <p class="battle-winner">${result}</p>
            <div class="battle-scores">
                <div>${pokemon1.name}: ${score1} points</div>
                <div>${pokemon2.name}: ${score2} points</div>
            </div>
        </div>
    `;
}

// Calculate a battle score for a Pokemon
function calculateBattleScore(pokemon) {
    const attack = getStatValue(pokemon, 'attack');
    const defense = getStatValue(pokemon, 'defense');
    const speed = getStatValue(pokemon, 'speed');
    const hp = getStatValue(pokemon, 'hp');
    
    // Simple scoring formula (you can make this more complex)
    return attack * 0.4 + defense * 0.3 + speed * 0.2 + hp * 0.1;
}

// Show loading indicator
function showLoading(message = 'Loading...') {
    const loading = document.createElement('div');
    loading.id = 'loading';
    loading.innerHTML = `
        <div class="loading-spinner"></div>
        <div class="loading-message">${message}</div>
    `;
    document.body.appendChild(loading);
}

// Hide loading indicator
function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.remove();
    }
}

// Expose functions to global scope for HTML event handlers
window.removePokemon = removePokemon;
window.selectForBattle = selectForBattle;
window.startBattle = startBattle;
