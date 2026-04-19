import {getPokemonMoveCategoryCounts} from "./pokemonData.js";
import { highlightBarMovesByCategory } from "./bar-script.js";

const marginP = { top: 20, right: 20, bottom: 100, left: 90 };

const outerWidthP = 850;
const outerHeightP = 420;

const widthP = outerWidthP - marginP.left - marginP.right;
const heightP = outerHeightP - marginP.top - marginP.bottom;

const svgP = d3.select("#pie")
    .append("svg")
    .attr("width", outerWidthP)
    .attr("viewBox", `0 0 ${outerWidthP} ${outerHeightP}`);

const gP = svgP.append("g");

const tooltip = d3.select("#pie")
    .append("div")
    .attr("class", "tooltip");

export async function updatePie(pokemonURL) {
    const counts = await getPokemonMoveCategoryCounts(pokemonURL);
    const data = [
        { category: "Physical", count: counts.physical },
        { category: "Special", count: counts.special },
        { category: "Status", count: counts.status }
    ].filter(d => d.count > 0);

    const radius = Math.min(widthP, heightP) / 2 - 20;
    gP.attr("transform", `translate(${outerWidthP / 2}, ${outerHeightP / 2})`);
    gP.selectAll("*").remove();
    svgP.selectAll(".legend").remove();
    svgP.selectAll(".title").remove();

    const color = d3.scaleOrdinal()
        .domain(["Physical", "Special", "Status"])
        .range(["orange", "steelblue", "green"]);

    const pie = d3.pie()
        .value(d => d.count);

    const arc = d3.arc()
        .innerRadius(0)
        .outerRadius(radius);

    const arcs = gP.selectAll("path")
        .data(pie(data))
        .join("path")
        .attr("d", arc)
        .attr("fill", d => color(d.data.category))
        .attr("stroke", "white")
        .attr("stroke-width", 1.5);

    svgP.append("text")
        .attr("class", "title")
        .attr("x", (outerWidthP / 2))
        .attr("y", 20)
        .attr("text-anchor", "middle")
        .text("Pokemon move categories");

    data.forEach((d, index) => {
        svgP.append("circle")
            .attr("class", "legend")
            .attr("cx", outerWidthP - 160)
            .attr("cy", 30 + index * 20)
            .attr("r", 5)
            .attr("fill", color(d.category));

        svgP.append("text")
            .attr("class", "legend")
            .attr("x", outerWidthP - 145)
            .attr("y", 34 + index * 20)
            .attr("text-anchor", "start")
            .text(d.category)
            .style("font-size", "14px");
    });

    function showTooltip(event, d) {
        tooltip
        .html(`<strong>${d.data.category}</strong><br/>Count: ${d.data.count}`)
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

    let selectedCategory = null;

    arcs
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
        selectedCategory = (selectedCategory === d.data.category) ? null : d.data.category;

        arcs.classed(
            "dimmed",
            a => selectedCategory !== null && a.data.category !== selectedCategory
        );

        arcs.attr(
            "opacity",
            a => (selectedCategory === null || a.data.category === selectedCategory) ? 1 : 0.45
        );
        highlightBarMovesByCategory(selectedCategory ? selectedCategory.toLowerCase() : null);
    });
}

updatePie("https://pokeapi.co/api/v2/pokemon/1/");