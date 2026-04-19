// table html structure https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/table
// for each loop https://khalilstemmler.com/blogs/javascript/for-each/
// syntax https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions
// export https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export
// sort https://dev.to/mick_patterson_/sorting-an-array-of-javascript-objects-in-a-specific-order-48am

// get moves
export const renderMoveTable = (moves) => {
    const moveTable = document.getElementById('move-table');
    moveTable.innerHTML = '';

    const sortedMoves = [...moves].sort((a, b) => b.power - a.power);

    const table = document.createElement('table');
    table.classList.add('move-table');

    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');

    const headers = ['Move', 'Owners', 'Power', 'Accuracy', 'PP', 'Type', 'Category'];

    headers.forEach((header) => {
        const th = document.createElement('th');
        th.textContent = header;
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');

    sortedMoves.forEach((move) => {
        const row = document.createElement('tr');

        const values = [
            move.name,
            move.owners.join(', '),
            move.power,
            move.accuracy,
            move.pp,
            move.type,
            move.category
        ];

        values.forEach((value) => {
            const td = document.createElement('td');
            td.textContent = value;
            row.appendChild(td);
        });

        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    moveTable.appendChild(table);
};