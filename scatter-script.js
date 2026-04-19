// I don't want a dot for every row in csv since there are differences in years for each coutnry. So averaging by coutnry is best here
// Color based region for third variable: https://d3js.org/d3-scale/ordinal
// scatter basics https://d3-graph-gallery.com/graph/scatter_basic.html
// legend https://d3-graph-gallery.com/graph/custom_legend.html

import { KantoPokemon, getPokemonAttack, getPokemonSpeed } from "./pokemonData.js";

const marginS = { top: 40, right: 20, bottom: 60, left: 50 };

const outerWidthS = 900;
const outerHeightS = 420;

const widthS = outerWidthS - marginS.left - marginS.right;
const heightS = outerHeightS - marginS.top - marginS.bottom;

const svgS = d3.select("#scatter")
    .append("svg")
    .attr("width", widthS)
    .attr("viewBox", `0 0 ${outerWidthS} ${outerHeightS}`);

const gS = svgS.append("g")
    .attr("transform", `translate(${marginS.left},${marginS.top})`);

const tooltipS = d3.select("#scatter")
    .append("div")
    .attr("class", "tooltip");

let points;
let selectedPokemon = "bulbasaur";

function updateHighlight() {
    if (!points) return;

    points
        .attr("fill", d => d.name === selectedPokemon ? "orange" : "steelblue")
        .attr("r", d => d.name === selectedPokemon ? 8 : 6)
        .attr("opacity", d => (selectedPokemon === null || d.name === selectedPokemon) ? 1 : 0.45);
}

export function pokemonHighlight(pokemonName) {
    selectedPokemon = pokemonName;
    updateHighlight();
}

async function updateChart() {
    const pokemonAndURLS = await KantoPokemon();

    const data = await Promise.all(pokemonAndURLS.map(async (pokemon) => {
        const attack = await getPokemonAttack(pokemon.url);
        const speed = await getPokemonSpeed(pokemon.url);
        return {
            name: pokemon.name,
            attack: attack,
            speed: speed
        };
    }));
    
    const minX = d3.min(data, d => d.attack);
    const maxX = d3.max(data, d => d.attack);
    const minY = d3.min(data, d => d.speed);
    const maxY = d3.max(data, d => d.speed);

    const x = d3.scaleLinear()
        .domain([minX, maxX])
        .nice()
        .range([0, widthS]);
    
    const y = d3.scaleLinear()
        .domain([minY, maxY])
        .nice()
        .range([heightS, 0]);

    gS.selectAll(".axis").remove();
    svgS.selectAll(".axis-label").remove();
    svgS.selectAll(".title").remove();

    gS.append("g")
        .attr("class", "axis x-axis")
        .attr("transform", `translate(0,${heightS})`)
        .call(d3.axisBottom(x));
    
    gS.append("g")
        .attr("class", "axis y-axis")
        .call(d3.axisLeft(y).ticks(6));

    svgS.append("text")
        .attr("class", "axis-label y-axis-label")
        .attr("text-anchor", "middle")
        .attr("dy", ".75em")
        .attr("transform", `translate(0,${heightS/2}) rotate(-90)`)
        .text("Speed");
    
    svgS.append("text")
        .attr("class", "axis-label x-axis-label")
        .attr("x", (outerWidthS / 2))
        .attr("y", outerHeightS - 5)
        .attr("text-anchor", "middle")
        .text("Attack");

    svgS.append("text")
        .attr("class", "title")
        .attr("x", (outerWidthS / 2))
        .attr("y", 0)
        .attr("dy", ".75em")
        .attr("text-anchor", "middle")
        .text("Attack vs Speed for Kanto Pokemon");

    points = gS.selectAll("circle")
        .data(data)
        .join("circle")
        .attr("cx", d => x(d.attack))
        .attr("cy", d => y(d.speed))
        .attr("r", 6)
        .attr("fill", "steelblue")
        .style("stroke", "black")
        .style("opacity", 0.7);

    function showTooltip(event, d) {
        tooltipS
        .html
            (`<div><p>${d.name}</p></div>
              <div>Attack: ${d.attack}</div>
              <div>Speed: ${d.speed}</div>`)
        .classed("visible", true);

        moveTooltip(event);
    }

    function moveTooltip(event) {
        const pad = 12;
        tooltipS
        .style("left", (event.clientX + pad) + "px")
        .style("top", (event.clientY + pad) + "px");
    }

    function hideTooltip() {
        tooltipS.classed("visible", false);
    }

    points
        .on("mouseover", (event, d) => 
        {
        d3.select(event.currentTarget)
            .attr("stroke", "DarkGoldenRod")
            .attr("stroke-width", 1.5);

        showTooltip(event, d);
        })
        .on("mousemove", (event) => 
        {
        moveTooltip(event);
        })
        .on("mouseout", (event) => 
        {
        d3.select(event.currentTarget)
            .attr("stroke", null)
            .attr("stroke-width", null);

        hideTooltip();
        })
        .on("click", (event, d) => 
        {
            selectedPokemon = (selectedPokemon === d.name) ? null : d.name;
            updateHighlight();
        });
    updateHighlight();
}

updateChart();


