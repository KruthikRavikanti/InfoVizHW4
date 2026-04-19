// sort https://dev.to/mick_patterson_/sorting-an-array-of-javascript-objects-in-a-specific-order-48am
// add class https://developer.mozilla.org/en-US/docs/Web/API/Element/classList
// map https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map
// using map to manipulate data https://dev.to/ivanadokic/javascript-array-methods-filter-map-reduce-and-sort-32m5
// event listener https://www.w3schools.com/js/js_htmldom_eventlistener.asp
// event value https://stackoverflow.com/questions/38348258/how-to-get-the-value-from-an-event-target-in-js
// set from array https://stackoverflow.com/questions/28965112/javascript-array-to-set

import { KantoPokemon, getPokemonSummary, getPokemonMoveDetails } from './pokemonData.js';
import { renderCompareBars } from './compare-bar-script.js';
import { renderMovesDeepDive } from './compare-scatter-script.js';
import { renderMoveTable } from './compare-table.js';

const currPokemon = {
    allPokemon: [],
    selectedUrls: [
        "https://pokeapi.co/api/v2/pokemon/1/",
        "https://pokeapi.co/api/v2/pokemon/4/",
        "https://pokeapi.co/api/v2/pokemon/7/"
    ],
    mode: "similar"
};

const updateSummaryCards = (summaries) => {
    // html ready
    summaries.forEach((summary, index) => {
        document.getElementById(`compare-image-${index}`).src = summary.image;
        document.getElementById(`compare-image-${index}`).alt = summary.name;
        document.getElementById(`compare-name-${index}`).textContent = summary.name;
        document.getElementById(`compare-types-${index}`).innerHTML = `<strong>Types:</strong> ${summary.types.join(', ')}`;
        document.getElementById(`compare-abilities-${index}`).innerHTML = `<strong>Abilities:</strong> ${summary.abilities.join(', ')}`;
        document.getElementById(`compare-height-${index}`).innerHTML = `<strong>Height:</strong> ${summary.height}`;
        document.getElementById(`compare-weight-${index}`).innerHTML = `<strong>Weight:</strong> ${summary.weight}`;
        document.getElementById(`compare-base-total-${index}`).innerHTML = `<strong>Base Stat Total:</strong> ${summary.baseStatsTotal}`;
        document.getElementById(`compare-evolution-stage-${index}`).innerHTML = `<strong>Evolution Stage:</strong> ${summary.evolutionStage}`;
        document.getElementById(`compare-evolution-family-${index}`).innerHTML = `<strong>Evolution Family:</strong> ${summary.evolutionFamily.join(', ')}`;
    });
};

const populateSelectedPokemon = () => {
    for (let i = 0; i < 3; i++) {
        const select = document.getElementById(`compare-select-${i}`);
        select.innerHTML = '';

        currPokemon.allPokemon.forEach((pokemon) => {
            const option = document.createElement('option');
            option.value = pokemon.url;
            option.textContent = pokemon.name;
            if (pokemon.url === currPokemon.selectedUrls[i]) {
                option.selected = true;
            }
            select.appendChild(option);
        });

        select.addEventListener('change', async (event) => {
            const nextUrl = event.target.value;
            currPokemon.selectedUrls[i] = nextUrl;
            await updateComparePage();
        });
    }

    // set mode initially and update if it changes
    const modeSelect = document.getElementById('compare-mode');
    modeSelect.value = currPokemon.mode;
    modeSelect.addEventListener('change', async (event) => {
        currPokemon.mode = event.target.value;
        toggleMode();
        await updateComparePage();
    });
};

const buildSharedMoves = (moveLists, summaries) => {
    // we just want the common moves, so start with all of the first list's moves
    let sharedNames = moveLists[0].map(move => move.name);

    // use the next lists to filter down from the current set of moves
    for (let i = 1; i < moveLists.length; i++) {
        const currentNames = moveLists[i].map(move => move.name);
        // only keep the move if it exists in this list too
        sharedNames = sharedNames.filter(name => currentNames.includes(name));
    }

    return sharedNames
        .map(name => {
            // since move is shared, it's guaranteed to be in the first list
            const move = moveLists[0].find(item => item.name === name);
            return {
                ...move,
                owners: summaries.map(summary => summary.name)
            };
        })
        .filter(move => move.power !== null)
        .sort((a, b) => b.power - a.power);
};

const buildUniqueMoveSets = (moveLists, summaries) => {
    const moveCounts = new Map();

    moveLists.forEach((list) => {
        const uniqueMoves = new Set(list.map(move => move.name));
        uniqueMoves.forEach((name) => {
            if (!moveCounts.get(name)) {
                moveCounts.set(name, 1);
            } else {
                moveCounts.set(name, moveCounts.get(name) + 1);
            }
        });
    });

    return moveLists.map((list, index) => {
        return list
            // if count is 1, only 1 pokemon has this unique power
            .filter(move => moveCounts.get(move.name) === 1 && move.power !== null)
            .sort((a, b) => b.power - a.power)
            .slice(0, 10) // only show top 10
            .map((move) => ({
                ...move,
                owners: [summaries[index].name]
            }));
    });
};

const buildMovesScatterData = (moveLists, summaries) => {
    const moveMap = new Map();

    moveLists.forEach((list, index) => {
        // 3 lists (one per pokemon)
        list.forEach((move) => {
            if (move.power === null || move.accuracy === null) {
                return;
            }

            if (!moveMap.has(move.name)) {
                moveMap.set(move.name, {
                    ...move,
                    owners: [summaries[index].name]
                });
            } else {
                const existingMove = moveMap.get(move.name);
                if (!existingMove.owners.includes(summaries[index].name)) {
                    existingMove.owners.push(summaries[index].name);
                }
            }
        });
    });

    const moves = Array.from(moveMap.values());
    moves.sort((a, b) => b.power - a.power);
    return moves;
};

const toggleMode = () => {
    const similarSection = document.getElementById('similar-section');
    const deepDiveSection = document.getElementById('deep-dive-section');

    if (currPokemon.mode === "similar") {
        similarSection.style.display = 'block';
        deepDiveSection.style.display = 'none';
    } else {
        similarSection.style.display = 'none';
        deepDiveSection.style.display = 'block';
    }
};

const updateComparePage = async () => {
    const summaries = await Promise.all(
        currPokemon.selectedUrls.map(url => getPokemonSummary(url))
    );

    const moveLists = await Promise.all(
        currPokemon.selectedUrls.map(url => getPokemonMoveDetails(url))
    );

    const sharedMoves = buildSharedMoves(moveLists, summaries);
    const uniqueMoveSets = buildUniqueMoveSets(moveLists, summaries);
    const unionMoves = buildMovesScatterData(moveLists, summaries);

    updateSummaryCards(summaries);
    renderCompareBars(sharedMoves, uniqueMoveSets, summaries);
    renderMovesDeepDive(unionMoves, renderMoveTable);
    renderMoveTable(unionMoves);
};

const loadComparePage = async () => {
    currPokemon.allPokemon = await KantoPokemon();
    populateSelectedPokemon();
    toggleMode();
    await updateComparePage();
};

loadComparePage();