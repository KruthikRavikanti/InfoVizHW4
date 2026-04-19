// referenced lab 8 demo
// scatter basics https://d3-graph-gallery.com/graph/scatter_basic.html
// legend https://d3-graph-gallery.com/graph/custom_legend.html
// brush basics https://d3js.org/d3-brush

const marginS = { top: 20, right: 20, bottom: 60, left: 60 };

const outerWidthS = 950;
const outerHeightS = 520;

const widthS = outerWidthS - marginS.left - marginS.right;
const heightS = outerHeightS - marginS.top - marginS.bottom;

const svgS = d3.select("#compare-scatter")
    .append("svg")
    .attr("width", outerWidthS)
    .attr("viewBox", `0 0 ${outerWidthS} ${outerHeightS}`);

const gS = svgS.append("g")
    .attr("transform", `translate(${marginS.left},${marginS.top})`);

const tooltipS = d3.select("#compare-scatter")
    .append("div")
    .attr("class", "tooltip");

const ownershipColor = d3.scaleOrdinal()
    .domain([1, 2, 3])
    .range(["#8ab6f9", "#f4a261", "#2a9d8f"]);

export const renderMovesDeepDive = (data, onBrushSelection) => {
    gS.selectAll("*").remove();
    svgS.selectAll(".axis-label").remove();
    svgS.selectAll(".title").remove();
    svgS.selectAll(".legend").remove();

    if (!data.length) {
        return;
    }

    const x = d3.scaleLinear()
        .domain([d3.min(data, d => d.accuracy), d3.max(data, d => d.accuracy)])
        .nice()
        .range([0, widthS]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.power)])
        .nice()
        .range([heightS, 0]);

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
        .attr("transform", `translate(15,${outerHeightS / 2}) rotate(-90)`)
        .text("Power");

    svgS.append("text")
        .attr("class", "axis-label x-axis-label")
        .attr("x", outerWidthS / 2)
        .attr("y", outerHeightS - 5)
        .attr("text-anchor", "middle")
        .text("Accuracy");

    svgS.append("text")
        .attr("class", "title")
        .attr("x", outerWidthS / 2)
        .attr("y", 20)
        .attr("text-anchor", "middle")
        .text("Moves Deep-dive: Accuracy vs Power");

    [1, 2, 3].forEach((count, index) => {
        svgS.append("circle")
            .attr("class", "legend")
            .attr("cx", outerWidthS - 170)
            .attr("cy", 30 + index * 20)
            .attr("r", 5)
            .attr("fill", ownershipColor(count));

        svgS.append("text")
            .attr("class", "legend")
            .attr("x", outerWidthS - 155)
            .attr("y", 34 + index * 20)
            .text(`Owned by ${count}`)
            .style("font-size", "12px");
    });

    const points = gS.selectAll("circle.move-point")
        .data(data, d => d.name)
        .join("circle")
        .attr("class", "move-point")
        .attr("cx", d => x(d.accuracy))
        .attr("cy", d => y(d.power))
        .attr("r", 6)
        .attr("fill", d => ownershipColor(d.owners.length))
        .style("stroke", "black")
        .style("opacity", 0.75);

    function showTooltip(event, d) {
        tooltipS
            .html(`
                <p>${d.name}</p>
                <div>Power: ${d.power}</div>
                <div>Accuracy: ${d.accuracy}</div>
                <div>PP: ${d.pp}</div>
                <div>Type: ${d.type}</div>
                <div>Category: ${d.category}</div>
                <div>Owners: ${d.owners.join(', ')}</div>
            `)
            .classed("visible", true);

        moveTooltip(event);
    }

    function moveTooltip(event) {
        const pad = 12;
        tooltipS
            .style("left", `${event.clientX + pad}px`)
            .style("top", `${event.clientY + pad}px`);
    }

    function hideTooltip() {
        tooltipS.classed("visible", false);
    }

    points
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
                .attr("stroke", "black")
                .attr("stroke-width", 1);

            hideTooltip();
        });

    const brush = d3.brush()
        .extent([[0, 0], [widthS, heightS]])
        .on("brush end", (e) => {
            const s = e.selection;

            if (!s) {
                points
                    .attr("opacity", 0.75)
                    .attr("r", 6);

                onBrushSelection(data);
            } else {
                const [[x0, y0], [x1, y1]] = s;
                const brushedMoves = [];

                points.attr("opacity", function(d) {
                    const cx = +d3.select(this).attr("cx");
                    const cy = +d3.select(this).attr("cy");
                    const isSelected = x0 <= cx && cx <= x1 && y0 <= cy && cy <= y1;

                    d3.select(this).attr("r", isSelected ? 8 : 6); // larger bubble

                    if (isSelected) {
                        brushedMoves.push(d);
                    }

                    return isSelected ? 1 : 0.15;
                });

                onBrushSelection(brushedMoves.length ? brushedMoves : data);
            }
        });

    gS.append("g")
        .attr("class", "brush")
        .call(brush);
};
