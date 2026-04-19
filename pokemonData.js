// This helped me understand hwo to make API calls: https://stackoverflow.com/questions/36975619/how-to-call-a-rest-web-service-api-from-javascript
// All the pokemon data is from here: https://pokeapi.co/

export const KantoPokemon = async () => {
    const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151');
    const data = await response.json();
    return data.results;
}

export const getPokemonImages = async (pokemonURL) => {
    const response = await fetch(pokemonURL);
    const data = await response.json();
    return data.sprites.front_default;
}

export const getPokemonTypes = async (pokemonURL) => {
    const response = await fetch(pokemonURL);
    const data = await response.json();
    return data.types.map(typeInfo => typeInfo.type.name);
}

export const getPokemonAttacks = async (pokemonURL) => {
    const response = await fetch(pokemonURL);
    const data = await response.json();
    return data.moves.map(moveInfo => ({
        name: moveInfo.move.name,
        url: moveInfo.move.url
    }));
}

export const getMovePower = async (moveURL) => {
    const response = await fetch(moveURL);
    const data = await response.json();
    return data.power;
}

export const getPokemonAttack = async (pokemonURL) => {
    const response = await fetch(pokemonURL);
    const data = await response.json();
    return data.stats.find(stat => stat.stat.name === "attack").base_stat;
}

export const getPokemonSpeed = async (pokemonURL) => {
    const response = await fetch(pokemonURL);
    const data = await response.json();
    return data.stats.find(stat => stat.stat.name === "speed").base_stat;
}

export const getPokemonBaseStats = async (pokemonURL) => {
    const response = await fetch(pokemonURL);
    const data = await response.json();
    return {
        hp: data.stats.find(stat => stat.stat.name === "hp").base_stat,
        attack: data.stats.find(stat => stat.stat.name === "attack").base_stat,
        defense: data.stats.find(stat => stat.stat.name === "defense").base_stat,
        specialAttack: data.stats.find(stat => stat.stat.name === "special-attack").base_stat,
        specialDefense: data.stats.find(stat => stat.stat.name === "special-defense").base_stat,
        speed: data.stats.find(stat => stat.stat.name === "speed").base_stat
    };
}

export const getEvolutionLine = async (pokemonURL) => {
    const response = await fetch(pokemonURL);
    const data = await response.json();
    const speciesResponse = await fetch(data.species.url);
    const speciesData = await speciesResponse.json();
    const evolutionChainResponse = await fetch(speciesData.evolution_chain.url);
    const evolutionChainData = await evolutionChainResponse.json();

    const chain = [];
    const collectEvolutionNames = (node) => {
        chain.push({
            name: node.species.name,
            url: `https://pokeapi.co/api/v2/pokemon/${node.species.name}`
        });
        node.evolves_to.forEach(nextNode => collectEvolutionNames(nextNode));
    };
    collectEvolutionNames(evolutionChainData.chain);
    return chain;
}

export const getMoveCategory = async (moveURL) => {
    const response = await fetch(moveURL);
    const data = await response.json();
    return data.damage_class.name;
}

export const getPokemonMoveCategoryCounts = async (pokemonURL) => {
    const moves = await getPokemonAttacks(pokemonURL);
    const categoryCounts = { physical: 0, special: 0, status: 0 };

    await Promise.all(moves.map(async (move) => {
        const category = await getMoveCategory(move.url);
        if (categoryCounts.hasOwnProperty(category)) {
            categoryCounts[category]++;
        }
    }));

    return categoryCounts;
}

export const getPokemonAbilities = async (pokemonURL) => {
    const response = await fetch(pokemonURL);
    const data = await response.json();
    return data.abilities.map(abilityInfo => abilityInfo.ability.name);
}

export const getPokemonSummary = async (pokemonURL) => {
    const response = await fetch(pokemonURL);
    const data = await response.json();

    const [image, types, abilities, baseStats, evolutionFamily] = await Promise.all([
        getPokemonImages(pokemonURL),
        getPokemonTypes(pokemonURL),
        getPokemonAbilities(pokemonURL),
        getPokemonBaseStats(pokemonURL),
        getEvolutionLine(pokemonURL)
    ]);

    const baseStatsTotal = Object.values(baseStats).reduce((sum, stat) => sum + stat, 0);
    const evolutionStage = evolutionFamily.findIndex(pokemon => pokemon.name === data.name) + 1;

    return {
        name: data.name,
        image,
        types,
        abilities,
        height: data.height,
        weight: data.weight,
        baseStats,
        baseStatsTotal,
        evolutionStage,
        evolutionFamily: evolutionFamily.map(pokemon => pokemon.name)
    };
};

export const getMoveDetails = async (moveURL) => {
    const response = await fetch(moveURL);
    const data = await response.json();
    return {
        power: data.power,
        accuracy: data.accuracy,
        pp: data.pp,
        type: data.type.name,
        category: data.damage_class.name
    };
}

export const getPokemonMoveDetails = async (pokemonURL) => {
    const moves = await getPokemonAttacks(pokemonURL);
    const moveDetails = await Promise.all(moves.map(async (move) => {
        const details = await getMoveDetails(move.url);
        return {
            name: move.name,
            url: move.url,
            ...details
        };
    }));
    return moveDetails;
}