// referenced lab 4 solution and lab 5 complete demo
// html colors https://www.w3schools.com/tags/ref_colornames.asp
// filter data https://stackoverflow.com/questions/36314656/selecting-a-section-of-data-from-csv-in-d3-js
// select unique values https://www.geeksforgeeks.org/javascript/how-to-get-distinct-values-from-an-array-of-objects-in-javascript/
// default selected value https://stackoverflow.com/questions/26898814/setting-default-selection-of-a-dropdown-menu-with-d3
// general reference https://dipankar-tnt.medium.com/d3-js-for-data-visualization-ae38a587e5ea
// lamda functions https://hevodata.com/learn/javascript-lambda-function/
// axis labels https://stackoverflow.com/questions/11189284/d3-axis-labeling
// bin for histogram https://d3js.org/d3-array/bin
// viewBox responsive sizing https://cloudinary.com/guides/image-effects/resize-svg 

import { getPokemonAttacks, getMovePower } from "./pokemonData.js";

const marginH = { top: 30, right: 20, bottom: 60, left: 50 };

const outerWidthH = 900;
const outerHeightH = 420;

const widthH = outerWidthH - marginH.left - marginH.right;
const heightH = outerHeightH - marginH.top - marginH.bottom;

const svgH = d3.select("#hist-bar")
    .append("svg")
    .attr("width", widthH)
    // .attr("outer-height", heightH)
    .attr("viewBox", `0 0 ${outerWidthH} ${outerHeightH}`)
    .attr("preserveAspectRatio", "xMidYMid meet");

const gH = svgH.append("g")
    .attr("transform", `translate(${marginH.left},${marginH.top})`);

const tooltip = d3.select("#hist-bar")
    .append("div")
    .attr("class", "tooltip");

export async function updateHistogram(pokemonURL) {
    const moves = await getPokemonAttacks(pokemonURL);
    const movePowers = await Promise.all(moves.map(move => getMovePower(move.url)));

    const data = moves.map((move, index) => ({
        name: move.name,
        power: movePowers[index] || 0
    })).filter(move => move.power > 0);

    const valuesForHistogram = data.map(d => d.power);
    const maxPower = d3.max(valuesForHistogram);

    const bins = d3.bin()
        .domain([0, maxPower])
        .thresholds(d3.range(0, maxPower + 20, 20))(valuesForHistogram);

    const x = d3.scaleLinear()
        .domain([0, maxPower])
        .nice()
        .range([0, widthH]);
    
    const y = d3.scaleLinear()
        .domain([0, d3.max(bins, d => d.length)])
        .nice()
        .range([heightH, 0]);

    const histogramBars = gH.selectAll(".hist-bar")
        .data(bins)
        .join("rect")
        .attr("class", "hist-bar")
        .attr("x", d => x(d.x0))
        .attr("y", d => y(d.length))
        .attr("width", d => Math.max(0, x(d.x1) - x(d.x0) - 1))
        .attr("height", d => heightH - y(d.length))
        .attr("fill", "#87CEEB");

    gH.selectAll(".axis").remove();
    svgH.selectAll(".axis-label").remove();
    svgH.selectAll(".title").remove();

    gH.append("g")
        .attr("class", "axis x-axis")
        .attr("transform", `translate(0,${heightH})`)
        .call(d3.axisBottom(x));
    
    gH.append("g")
        .attr("class", "axis y-axis")
        .call(d3.axisLeft(y).ticks(6));

    svgH.append("text")
        .attr("class", "axis-label y-axis-label")
        .attr("text-anchor", "middle")
        .attr("dy", ".75em")
        .attr("transform", `translate(0,${heightH/2}) rotate(-90)`)
        .text("Number of Moves");
    
    svgH.append("text")
        .attr("class", "axis-label x-axis-label")
        .attr("x", (outerWidthH / 2))
        .attr("y", outerHeightH - 5)
        .attr("text-anchor", "middle")
        .text("Move Power");

    svgH.append("text")
        .attr("class", "title")
        .attr("x", (outerWidthH / 2))
        .attr("y", 0)
        .attr("dy", ".75em")
        .attr("text-anchor", "middle")
        .text("Distribution of Move Powers");

    function showTooltip(event, d) {
        tooltip
        .html(`<p>Range: ${d.x0} - ${d.x1}</p><p>Count: ${d.length} </p>`)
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

    histogramBars
        .on("mouseover", (event, d) => 
        {
        d3.select(event.currentTarget)
            .attr("stroke", "steelblue")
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
        });
}

updateHistogram("https://pokeapi.co/api/v2/pokemon/1/");

