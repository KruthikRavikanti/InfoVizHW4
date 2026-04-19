// referenced lab 4 solution and lab 5 complete demo
// html colors https://www.w3schools.com/tags/ref_colornames.asp
// filter data https://stackoverflow.com/questions/36314656/selecting-a-section-of-data-from-csv-in-d3-js
// select unique values https://www.geeksforgeeks.org/javascript/how-to-get-distinct-values-from-an-array-of-objects-in-javascript/
// default selected value https://stackoverflow.com/questions/26898814/setting-default-selection-of-a-dropdown-menu-with-d3
// general reference https://dipankar-tnt.medium.com/d3-js-for-data-visualization-ae38a587e5ea
// lamda functions https://hevodata.com/learn/javascript-lambda-function/
// axis labels https://stackoverflow.com/questions/11189284/d3-axis-labeling

import { getMovePower, getPokemonAttacks, getMoveCategory } from "./pokemonData.js";

const marginB = { top: 30, right: 20, bottom: 100, left: 50 };

const outerWidthB = 900;
const outerHeightB = 420;

const widthB = outerWidthB - marginB.left - marginB.right;
const heightB = outerHeightB - marginB.top - marginB.bottom;

const svgB = d3.select("#bar")
    .append("svg")
    .attr("width", widthB)
    .attr("viewBox", `0 0 ${outerWidthB} ${outerHeightB}`);

const gB = svgB.append("g")
    .attr("transform", `translate(${marginB.left},${marginB.top})`);

const tooltip = d3.select("#bar")
    .append("div")
    .attr("class", "tooltip");

let currBars = null

export async function updateChart(pokemonURL) {
    const moves = await getPokemonAttacks(pokemonURL);
    const movePowers = await Promise.all(moves.map(move => getMovePower(move.url)));
    const mmoveCategories = await Promise.all(moves.map(move => getMoveCategory(move.url)));
    
    const data = moves.map((move, index) => ({
        name: move.name,
        power: movePowers[index] || 0,
        category: mmoveCategories[index]
    })).filter(move => move.power > 0);
    
    const x = d3.scaleBand()
        .domain(data.map(d => d.name))
        .range([0, widthB])
        .padding(0.2)
        .paddingOuter(0.3);
    
    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.power)])
        .nice()
        .range([heightB, 0]);

    const bars = gB.selectAll("rect")
        .data(data, d => d.name)
        .join("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.name))
        .attr("y", d => y(d.power))
        .attr("width", x.bandwidth())
        .attr("height", d => heightB - y(d.power))
        .attr("fill", "orange");

    currBars = bars

    gB.selectAll(".axis").remove();
    svgB.selectAll(".axis-label").remove();
    svgB.selectAll(".title").remove();

    gB.append("g")
        .attr("class", "axis x-axis")
        .attr("transform", `translate(0,${heightB})`)
        .call(d3.axisBottom(x));

    gB.select(".x-axis").selectAll("text")
        .attr("transform", "rotate(-90)")
        .attr("text-anchor", "end")
        .attr("dx", "-.75em")
        .attr("dy", "-.60em")
    
    gB.append("g")
        .attr("class", "axis y-axis")
        .call(d3.axisLeft(y).ticks(6));

    svgB.append("text")
        .attr("class", "axis-label y-axis-label")
        .attr("text-anchor", "middle")
        .attr("dy", ".75em")
        .attr("transform", `translate(0,${heightB/2}) rotate(-90)`)
        .text("Move Power");
    
    svgB.append("text")
        .attr("class", "axis-label x-axis-label")
        .attr("x", (outerWidthB / 2))
        .attr("y", outerHeightB - 5)
        .attr("text-anchor", "middle")
        .text("Pokemon Moves");

    svgB.append("text")
        .attr("class", "title")
        .attr("x", (outerWidthB / 2))
        .attr("y", 0)
        .attr("dy", ".75em")
        .attr("text-anchor", "middle")
        .text("Pokemon Move Powers");


    function showTooltip(event, d) {
        tooltip
        .html(`<p>${d.name}</p><div>Power: ${d.power}</div>`)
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

    let selectMove = null;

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
        selectMove = (selectMove === d.name) ? null : d.name;

        bars.classed(
            "dimmed",
            b => selectMove !== null && b.name !== selectMove
        );

        bars.attr(
            "opacity",
            b => (selectMove === null || b.name === selectMove) ? 1 : 0.45
        );
    });
}

export function highlightBarMovesByCategory(category) {
    if (!currBars) return;

    if (!category) {
        currBars.attr("opacity", 1);
        return;
    }

    currBars.attr(
        "opacity",
        d => d.category === category ? 1 : 0.25
    );
}
