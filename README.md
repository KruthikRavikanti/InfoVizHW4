# Pokémon Character Visualization Dashboard

Welcome to the Pokémon character visualization dashboard (Option 1)! 

I am using the Pokémon API provided by Nintendo to collect different data about each Pokémon. Some examples of this data are moves, evolution chains, and physical attributes. There is a bunch of data, but most of the data was discrete and not continuous, which limited my visualization options. This was a challenge, but I present the available data in a very elegant way to understand each Pokémon’s strengths and weaknesses.

The visualization dashboard is split up into two pages: Characters and Compare. Compare also has two visualization options for Similar Moves and Moves Deep-dive.

## Characters tab
*(accessed by top nav bar)*

1. Upon running the visualization, you will see all Kanto Pokémon listed with their types.
2. The Pokémon list can be hidden, filtered by type, or sorted in alphabetical order.
    * Default is how they are listed in the Pokédex.
3. Once a user selects a Pokémon, they can see a summary card and other visualizations on the bottom.
4. The summary chart loads an image of the Pokémon and lists attributes like height, weight, evolution stage, and much more.
5. The charts are as follows, and they are interconnected:
    * **Bar chart:** Based on the Pokémon selected, it presents all the moves and their power. The moves highlighted can change based on what damage class is selected in the pie chart. There is also a tooltip at every bar upon hovering for precise measurement of move power.
    * **Scatter chart:** All the Pokémon are plotted where the x-axis is attack and y-axis is speed. The user can see that the selected Pokémon is highlighted, and they can compare how they stand against other Pokémon. There is also a tooltip for the precise attack and speed information upon hovering over a point.
    * **Histogram chart:** Based on the selected Pokémon, this chart shows how many moves are in a certain move power range. This also has a tooltip upon hovering to expose more information.
    * **Stacked bar chart:** Based on the selected Pokémon, this chart will show base stats for all of the Pokémon in the evolution chain stacked on top of each other. These base stats are speed, attack, HP, etc. There is also a tooltip here to expose more information about each Pokémon in the evolution chain.
    * **Pie chart:** Based on the selected Pokémon, there are three damage classes, and the pie is split by number of moves by percentages. There is also a tooltip upon hovering to understand frequency of moves. Also, when a damage class is selected, those bars are highlighted in the bar chart.

## Compare tab
*(accessed by nav bar)*

Here users can compare up to 3 Pokémon by looking at their summaries. They can also use the toggle to change the Pokémon they are comparing. Finally, there’s also a toggle to switch between Similar Moves and Moves Deep-dive.

### Similar Moves

1. Once this is selected in the toggle, three bar charts will appear.
2. The master bar chart shows all the moves shared across the 3 Pokémon being compared.
3. There are individual bar charts for each Pokémon showing the moves only unique to them.
4. There is a legend to show if a move is in the physical or special attack classes. And there’s a tooltip exposed upon hovering on each bar that reveals more information about a move.

### Moves Deep-dive

1. Here a user can learn more about all the moves.
2. There is a scatter plot that has all the moves across all three Pokémon (union). They are ordered by accuracy and power, so the user can easily compare and visualize moves of other Pokémon. Upon hovering over a point, a tooltip will be revealed for more information.
3. There is also a brushing feature where you can select an area of the scatter plot, and the table beside it reveals more information about each move. Who owns the move? What are the damage classes? And many other details.

* please note: the poison damage class moves have been excluded from certain charts since many of them do not have an accuracy or power measurement.

## Inspiration

This visualization was inspired by this example given in the homework description:

https://buckets.peterbeshai.com/app/#/playerView/201933_2015?playerSelector=true

## How to run

To run this code, please do the following:

1. Open the folder in VS Code.
2. Open a local server using the `index.html` file.
3. Please make sure the Characters and Compare tabs show up on the nav bar.
4. If not, launch the server from `compare.html`.