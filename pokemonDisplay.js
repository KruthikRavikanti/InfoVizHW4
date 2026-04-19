// Pokemon SVGs are collected form here: https://github.com/duiker101/pokemon-type-svg-icons/releases/tag/1.0.0
// Pokemon colored type svgs: https://github.com/partywhale/pokemon-type-icons
// add class https://developer.mozilla.org/en-US/docs/Web/API/Element/classList
// sorting https://dev.to/mick_patterson_/sorting-an-array-of-javascript-objects-in-a-specific-order-48am
// bold in javascript https://stackoverflow.com/questions/32531609/how-to-add-bold-text-using-javascript
// hide/show https://www.w3schools.com/howto/howto_js_toggle_hide_show.asp

import { KantoPokemon, getPokemonTypes, getPokemonSummary } from './pokemonData.js';
import { updateChart } from './bar-script.js';
import { pokemonHighlight } from './scatter-script.js';
import { updateHistogram } from './histogram-script.js';
import { updateStackedBar } from './stacked-bar-script.js';
import { updatePie } from './pie-script.js';

const icons = {
    bug: "./icons/bug.svg",
    dark: "./icons/dark.svg",
    dragon: "./icons/dragon.svg",
    electric: "./icons/electric.svg",
    fairy: "./icons/fairy.svg",
    fighting: "./icons/fighting.svg",
    fire: "./icons/fire.svg",
    flying: "./icons/flying.svg",
    ghost: "./icons/ghost.svg",
    grass: "./icons/grass.svg",
    ground: "./icons/ground.svg",
    ice: "./icons/ice.svg",
    normal: "./icons/normal.svg",
    poison: "./icons/poison.svg",
    psychic: "./icons/psychic.svg",
    rock: "./icons/rock.svg",
    steel: "./icons/steel.svg",
    water: "./icons/water.svg"
};
let selectedTypeFilter = "all";

const displayPokemon = async () => {
    let pokemonAndURLS = await KantoPokemon();
    const pokemonList = document.getElementById('pokemon-list');
    pokemonList.innerHTML = '';
    const pokemonImageElement = document.getElementById('pokemon-image');
    const pokemonSection = document.createElement('div');
    let selectedPokemon = null;

    for (let i = 0; i < pokemonAndURLS.length; i++) {
        const pokemon = pokemonAndURLS[i];
        const poke = document.createElement('div');
        const divRight = document.createElement('div');
        const divLeft = document.createElement('div');
        poke.classList.add('pokemon-entry');
        poke.classList.add('opposite-sides');

        const types = await getPokemonTypes(pokemon.url);
        if (selectedTypeFilter !== "all" && !types.includes(selectedTypeFilter)) {
            continue;
        }
        divRight.textContent = pokemon.name;
        divLeft.appendChild(createIcons(types));
        poke.style.cursor = 'pointer';

        if (pokemon.name === 'bulbasaur') {
            poke.classList.add('selected');
            selectedPokemon = poke;
        }

        poke.addEventListener('click', async () => {
            if (selectedPokemon) {
                selectedPokemon.classList.remove('selected');
            }
            poke.classList.add('selected');
            selectedPokemon = poke;

            await updateDashboard(pokemon);
        });

        poke.appendChild(divRight);
        poke.appendChild(divLeft);
        pokemonSection.appendChild(poke);
    }

    pokemonList.appendChild(pokemonSection);
    await updateDashboard(
        {
            name: "bulbasaur",
            url: "https://pokeapi.co/api/v2/pokemon/1/"
        }
    );

};

const typeFilter = () => {
    const typeSelect = document.getElementById('sort-type');
    typeSelect.addEventListener('change', async (event) => {
        selectedTypeFilter = event.target.value;
        await displayPokemon();
    });
};

const updateDashboard = async (pokemon) => {
    const summary = await getPokemonSummary(pokemon.url);

    const pokemonImageElement = document.getElementById('pokemon-image');
    const summaryName = document.getElementById('summary-name');
    const summaryTypes = document.getElementById('summary-types');
    const summaryAbilities = document.getElementById('summary-abilities');
    const summaryHeight = document.getElementById('summary-height');
    const summaryWeight = document.getElementById('summary-weight');
    const summaryBaseTotal = document.getElementById('summary-base-total');
    const summaryEvolutionStage = document.getElementById('summary-evolution-stage');
    const summaryEvolutionFamily = document.getElementById('summary-evolution-family');

    pokemonImageElement.src = summary.image;

    summaryName.textContent = summary.name;
    summaryTypes.innerHTML = `<strong>Types:</strong> ${summary.types.join(', ')}`;
    summaryAbilities.innerHTML = `<strong>Abilities:</strong> ${summary.abilities.join(', ')}`;
    summaryHeight.innerHTML = `<strong>Height:</strong> ${summary.height}`;
    summaryWeight.innerHTML = `<strong>Weight:</strong> ${summary.weight}`;
    summaryBaseTotal.innerHTML = `<strong>Base Stat Total:</strong> ${summary.baseStatsTotal}`;
    summaryEvolutionStage.innerHTML = `<strong>Evolution Stage:</strong> ${summary.evolutionStage}`;
    summaryEvolutionFamily.innerHTML = `<strong>Evolution Family:</strong> ${summary.evolutionFamily.join(', ')}`;

    await updateChart(pokemon.url);
    await updateHistogram(pokemon.url);
    await updateStackedBar(pokemon.url);
    await updatePie(pokemon.url);
    pokemonHighlight(pokemon.name);
};

const toggleHideButton = ()  => {
    const hide = document.getElementById('hide');
    const pokemonList = document.getElementById('pokemon-list');

    hide.addEventListener('click', () => {
        if (pokemonList.style.display === 'none') {
            pokemonList.style.display = 'block';
            hide.textContent = "-- Hide --";
        } else {
            pokemonList.style.display = 'none';
            hide.textContent = "-- Show --";
        }
    });
};

const createIcons = (types) => {
    const typeContainer = document.createElement('div');
    typeContainer.classList.add('type-icons');

    types.forEach((type) => {
        const icon = document.createElement('img');
        icon.src = icons[type];
        icon.title = type;
        icon.classList.add('type-icon');
        typeContainer.appendChild(icon);
    });

    return typeContainer;
};

typeFilter();
toggleHideButton();
displayPokemon();