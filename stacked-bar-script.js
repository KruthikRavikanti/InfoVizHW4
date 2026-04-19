// referenced lab 4 solution and lab 5 complete demo
// html colors https://www.w3schools.com/tags/ref_colornames.asp
// filter data https://stackoverflow.com/questions/36314656/selecting-a-section-of-data-from-csv-in-d3-js
// select unique values https://www.geeksforgeeks.org/javascript/how-to-get-distinct-values-from-an-array-of-objects-in-javascript/
// default selected value https://stackoverflow.com/questions/26898814/setting-default-selection-of-a-dropdown-menu-with-d3
// general reference https://dipankar-tnt.medium.com/d3-js-for-data-visualization-ae38a587e5ea
// lamda functions https://hevodata.com/learn/javascript-lambda-function/
// axis labels https://stackoverflow.com/questions/11189284/d3-axis-labeling


// stacked bar chart https://observablehq.com/@d3/stacked-bar-chart/2
// stack https://d3js.org/d3-shape/stack
// numbers with commas https://teamtreehouse.com/community/javascript-formatting-numbers-with-commas

import {getEvolutionLine, getPokemonBaseStats} from "./pokemonData.js";

const marginSB = { top: 20, right: 20, bottom: 100, left: 90 };

const outerWidthSB = 850;
const outerHeightSB = 420;

const widthSB = outerWidthSB - marginSB.left - marginSB.right;
const heightSB = outerHeightSB - marginSB.top - marginSB.bottom;

const svgSB = d3.select("#stacked-bar")
    .append("svg")
    .attr("width", outerWidthSB)
    .attr("viewBox", `0 0 ${outerWidthSB} ${outerHeightSB}`);

const gSB = svgSB.append("g")
    .attr("transform", `translate(${marginSB.left},${marginSB.top})`);

const tooltip = d3.select("#stacked-bar")
    .append("div")
    .attr("class", "tooltip");

export async function updateStackedBar(pokemonURL) {
    const evolutionLine = await getEvolutionLine(pokemonURL);
    const data = await Promise.all(evolutionLine.map(async (pokemon) => {
        const baseStats = await getPokemonBaseStats(pokemon.url);
        return {
            name: pokemon.name,
            ...baseStats
        };
    }));

 
    const x = d3.scaleBand()
        .domain(data.map(d => d.name))
        .range([0, widthSB])
        .padding(0.2)
        .paddingOuter(0.3);
    
    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.hp + d.attack + d.defense + d.specialAttack + d.specialDefense + d.speed)])
        .nice()
        .range([heightSB, 0]);

    const stackBars = ["hp", "attack", "defense", "specialAttack", "specialDefense", "speed"];
    const color = d3.scaleOrdinal()
        .domain(stackBars)
        .range(["green", "orange", "steelblue", "purple", "pink", "cyan"]);
    const stack = d3.stack()
        .keys(stackBars);
    const series = stack(data);
    const layers = gSB.selectAll(".layer")
        .data(series, d => d.key)
        .join("g")
        .attr("class", "layer")
        .attr("fill", d => color(d.key));
    const bars = layers.selectAll("rect")
        .data(d => d)
        .join("rect")
        .attr("x", d => x(d.data.name))
        .attr("y", d => y(d[1]))
        .attr("width", x.bandwidth())
        .attr("height", d => y(d[0]) - y(d[1]));

    gSB.selectAll(".axis").remove();
    svgSB.selectAll(".axis-label").remove();
    svgSB.selectAll(".title").remove();
    svgSB.selectAll(".legend").remove();

    stackBars.forEach((stat, index) => {
        const column = index % 2; // two columns since 
        const row = Math.floor(index / 2);

        svgSB.append("rect")
            .attr("class", "legend")
            .attr("x", outerWidthSB - 220 + column * 120)
            .attr("y", outerHeightSB - 55 + row * 18)
            .attr("width", 10)
            .attr("height", 10)
            .attr("fill", color(stat));

        svgSB.append("text")
            .attr("class", "legend")
            .attr("x", outerWidthSB - 205 + column * 120)
            .attr("y", outerHeightSB - 46 + row * 18)
            .attr("text-anchor", "start")
            .text(stat)
            .style("font-size", "12px");
    });

    gSB.append("g")
        .attr("class", "axis x-axis")
        .attr("transform", `translate(0,${heightSB})`)
        .call(d3.axisBottom(x));

    gSB.select(".x-axis").selectAll("text")
        .attr("text-anchor", "mddle")
        .attr("dy", "1.2em")
        .style("font-size", "14px");
    
    gSB.append("g")
        .attr("class", "axis y-axis")
        .call(d3.axisLeft(y).ticks(6));

    svgSB.append("text")
        .attr("class", "axis-label y-axis-label")
        .attr("text-anchor", "middle")
        .attr("dy", ".75em")
        .attr("transform", `translate(0,${heightSB/2}) rotate(-90)`)
        .text("Total Base Stats");
    
    svgSB.append("text")
        .attr("class", "axis-label x-axis-label")
        .attr("x", (outerWidthSB / 2))
        .attr("y", outerHeightSB - 5)
        .attr("text-anchor", "middle")
        .text("Evolution Stage");

    svgSB.append("text")
        .attr("class", "title")
        .attr("x", (outerWidthSB / 2))
        .attr("y", 0)
        .attr("dy", ".75em")
        .attr("text-anchor", "middle")
        .text("Base Stats for Pokemon Evolution Line");


    function showTooltip(event, d) {
        tooltip
        .html(`<p>${d.data.name}</p>
            <p>HP: ${d.data.hp}</p>
            <p>Attack: ${d.data.attack}</p>
            <p>Defense: ${d.data.defense}</p>
            <p>Special Attack: ${d.data.specialAttack}</p>
            <p>Special Defense: ${d.data.specialDefense}</p>
            <p>Speed: ${d.data.speed}</p>`)
        .classed("visible", true);
        moveTooltip(event);
    }

    function moveTooltip(event) {
        const pad = 12;
        tooltip
        .style("left", (event.clientX + pad) + "px")
        .style("top", (event.clientY + pad) + "px");
    }

    function hideTooltip() {
        tooltip.classed("visible", false);
    }

    let selectedStage = null;

    bars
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
        selectedStage = (selectedStage === d.data.name) ? null : d.data.name;

        bars.classed(
            "dimmed",
            b => selectedStage !== null && b.data.name !== selectedStage
        );

        bars.attr(
            "opacity",
            b => (selectedStage === null || b.data.name === selectedStage) ? 1 : 0.45
        );
    });
}

updateStackedBar("https://pokeapi.co/api/v2/pokemon/1/");