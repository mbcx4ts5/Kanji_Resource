// Find the HTML element where we will display the data.
const elementExplorer = document.getElementById("chapter-explorer");

// Load all three JSON files.
Promise.all([
    fetch("data/chapters.json").then(response => response.json()),
    fetch("data/kanji.json").then(response => response.json()),
    fetch("data/elements.json").then(response => response.json())
])

// Continue once all three files have loaded.
.then(([chapters, kanjiList, elementList]) => {

    // Clear the loading message.
    elementExplorer.replaceChildren();

    // Generate curriculum display numbers.
    const { elementDisplayNumbers } =
        generateDisplayNumbers(chapters, kanjiList, elementList);

    // Define the order in which groups should appear.
    const groupOrder = [
        "Nature",
        "Tools",
        "Body Parts",
        "People",
        "Plants",
        "Animals",
        "Travel",
        "Clothing",
        "Structures",
        "Other"
    ];


    // Organise elements into groups.
    const groupedElements = new Map();

    groupOrder.forEach(group => {
        groupedElements.set(group, []);
    });

    elementList.forEach(element => {

        // Check which group the element belongs to.
        const group = element.group;

        // Add the element to its corresponding group.
        if (groupedElements.has(group)) {
            groupedElements.get(group).push(element);
        } else {
            console.warn(`Unknown element group: ${group}`);
        }

    });


    // Create a section for each group.
    groupOrder.forEach(group => {

        // Create the collapsible section.
        const groupSection = document.createElement("details");
        groupSection.className = "chapter-section";


        // Display the group heading.
        const heading = document.createElement("summary");
        heading.className = "chapter-heading";
        heading.textContent = group;

        groupSection.appendChild(heading);


        // Create the buttons grid.
        const elementGrid = document.createElement("div");
        elementGrid.className = "kanji-grid";


        // Go through every element in this group.
        groupedElements.get(group).forEach(element => {

            // Create the button.
            const button = document.createElement("button");
            button.className = "kanji-button kanji-button--element";


            // Create the character label.
            const character = document.createElement("span");
            character.className = "kanji-button-character";
            character.textContent = element.character;


            // Create the curriculum ID label.
            const id = document.createElement("span");
            id.className = "kanji-button-id";
            id.textContent = element.id;


            // Create the element name label.
            const name = document.createElement("span");
            name.className = "kanji-button-keyword";
            name.textContent = element.name;


            // Add the labels to the button.
            button.appendChild(character);
            button.appendChild(id);
            button.appendChild(name);


            // Navigate to the individual element page.
            button.addEventListener("click", () => {
                window.location.href = `element.html?id=${element.id}`;
            });


            // Add the button to the grid.
            elementGrid.appendChild(button);

        });


        // Add the grid to the collapsible section.
        groupSection.appendChild(elementGrid);


        // Add the section to the page.
        elementExplorer.appendChild(groupSection);

    });

})


// Handle errors.
.catch(error => {
    console.error("Error loading elements index:", error);
    elementExplorer.textContent = "Unable to load elements.";
});