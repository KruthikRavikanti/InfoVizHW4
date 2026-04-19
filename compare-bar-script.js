// return values https://stackoverflow.com/questions/2917175/return-multiple-values-in-javascript
// return multiple values https://geshan.com.np/blog/2022/07/javascript-return-multiple-values/
// join https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/join

const createBarTemplate = (id, outerWidth, outerHeight) => {
    const margin = { top: 35, right: 20, bottom: 110, left: 50 };

    const width = outerWidth - margin.left - margin.right;
    const height = outerHeight - margin.top - margin.bottom;

    const svg = d3.select(id)
        .append("svg")
        .attr("width", outerWidth)
        .attr("viewBox", `0 0 ${outerWidth} ${outerHeight}`);

    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const tooltip = d3.select(id)
        .append("div")
        .attr("class", "tooltip");

    return {svg, g, tooltip, width, height, outerWidth, outerHeight};
};

// create 4 charts
const sharedBarChart = createBarTemplate("#compare-shared-bar", 1000, 420);
const pokemon1BarChart = createBarTemplate("#compare-unique-0", 420, 320);
const pokemon2BarChart = createBarTemplate("#compare-unique-1", 420, 320);
const pokemon3BarChart = createBarTemplate("#compare-unique-2", 420, 320);

const moveColor = d3.scaleOrdinal()
    .domain(["physical", "special", "status"])
    .range(["orange", "steelblue", "green"]);

const renderSingleBarChart = (context, data, pokemon, shared) => {
    // per chart parameters: svg basics, data (moves), pokemon name(s), boolean to trigger shared title
    const {svg, g, tooltip, width, height, outerWidth, outerHeight} = context;

    g.selectAll("*").remove();
    svg.selectAll(".axis-label").remove();
    svg.selectAll(".title").remove();
    svg.selectAll(".empty-state").remove();
    svg.selectAll(".legend").remove();

    if (!data.length) {
        svg.append("text")
            .attr("class", "empty-state")
            .attr("x", outerWidth / 2)
            .attr("y", outerHeight / 2)
            .attr("text-anchor", "middle")
            .text(shared ? "No shared moves to show" : "No unique moves to show");
        return;
    }

    const x = d3.scaleBand()
        .domain(data.map(d => d.name))
        .range([0, width])
        .padding(0.2)
        .paddingOuter(0.3);

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.power)])
        .nice()
        .range([height, 0]);

    const bars = g.selectAll("rect")
        .data(data, d => d.name)
        .join("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.name))
        .attr("y", d => y(d.power))
        .attr("width", x.bandwidth())
        .attr("height", d => height - y(d.power))
        .attr("fill", d => moveColor(d.category));

    g.append("g")
        .attr("class", "axis x-axis")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x));

    g.select(".x-axis").selectAll("text")
        .attr("transform", "rotate(-90)")
        .attr("text-anchor", "end")
        .attr("dx", "-.75em")
        .attr("dy", "-.60em");

    g.append("g")
        .attr("class", "axis y-axis")
        .call(d3.axisLeft(y).ticks(6));

    svg.append("text")
        .attr("class", "axis-label y-axis-label")
        .attr("text-anchor", "middle")
        .attr("dy", ".75em")
        .attr("transform", `translate(5,${outerHeight / 2.5}) rotate(-90)`)
        .text("Move Power");
    
    svg.append("text")
        .attr("class", "axis-label x-axis-label")
        .attr("x", outerWidth / 2)
        .attr("y", outerHeight - 5)
        .attr("text-anchor", "middle")
        .text(pokemon + " moves");

    let title;

    if (shared) {
        title = "Moves Shared Across All Selected Pokemon";
    } else {
        title = `${pokemon}'s Unique Moves`;
    }

    svg.append("text")
        .attr("class", "title")
        .attr("x", outerWidth / 2)
        .attr("y", 20)
        .attr("text-anchor", "middle")
        .text(title);

    const legendItems = ["physical", "special"];

    for (let i = 0; i < legendItems.length; i++) {
        const category = legendItems[i];

        svg.append("rect")
            .attr("class", "legend")
            .attr("x", outerWidth - 80)
            .attr("y", 30 + i * 18)
            .attr("width", 10)
            .attr("height", 10)
            .attr("fill", moveColor(category));

        svg.append("text")
            .attr("class", "legend")
            .attr("x", outerWidth - 65)
            .attr("y", 39 + i * 18)
            .attr("font-size", "11px")
            .text(category);
    }

    function showTooltip(event, d) {
        tooltip
            .html(`
                <p>${d.name}</p>
                <p>Power: ${d.power}</p>
                <p>Accuracy: ${d.accuracy ?? "N/A"}</p>
                <p>Type: ${d.type}</p>
                <p>Category: ${d.category}</p>
                <p>Owners: ${d.owners.join(', ')}</p>
            `)
            .classed("visible", true);

        moveTooltip(event);
    }

    function moveTooltip(event) {
        const pad = 12;
        tooltip
            .style("left", `${event.clientX + pad}px`)
            .style("top", `${event.clientY + pad}px`);
    }

    function hideTooltip() {
        tooltip.classed("visible", false);
    }

    let selectedMove = null;

    bars
        .on("mouseover", (event, d) => {
            d3.select(event.currentTarget)
                .attr("stroke", "DarkGoldenRod")
                .attr("stroke-width", 1.5);

            showTooltip(event, d);
        })
        .on("mousemove", (event) => {
            moveTooltip(event);
        })
        .on("mouseout", (event) => {
            d3.select(event.currentTarget)
                .attr("stroke", null)
                .attr("stroke-width", null);

            hideTooltip();
        })
        .on("click", (event, d) => {
            selectedMove = selectedMove === d.name ? null : d.name;

            bars.attr(
                "opacity",
                bar => selectedMove === null || bar.name === selectedMove ? 1 : 0.45
            );
        });
};

// get all data and create each chart
export const renderCompareBars = (sharedMoves, uniqueMoveSets, summaries) => {
    // shared
    const allPokemonNames = [summaries[0].name, summaries[1].name, summaries[2].name].join(", ");
    renderSingleBarChart(sharedBarChart, sharedMoves, allPokemonNames, true);

    // unique
    renderSingleBarChart(pokemon1BarChart, uniqueMoveSets[0], summaries[0].name, false);
    renderSingleBarChart(pokemon2BarChart, uniqueMoveSets[1], summaries[1].name, false);
    renderSingleBarChart(pokemon3BarChart, uniqueMoveSets[2], summaries[2].name, false);
};