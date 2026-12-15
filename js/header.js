// Load Shared Header element
fetch("header.html")
.then(response => {
    if (!response.ok) {
        throw new Error("Could not load header")
    }

    return response.text();
})

.then(html => {
    document.getElementById("site-header").innerHTML = html;
    initialiseHeader();
})
.catch(error => {
    console.error("Header loading error:", error);
})

// Get element names for search query
function findElementNames(searchTerm, elementList) {

    // Split search into words
    const words = searchTerm.toLowerCase().replace(/,/g, " ").split(/\s+/);

    // Sort element names by length with longest first
    const sortedElements = [...elementList].sort((a, b) =>
        b.name.length - a.name.length
    );

    const matchedElements = [];

    // Look for matched elements - prioritise longest elements first
    let position = 0;
    while (position < words.length) {
        let match = null;
        for (const element of sortedElements) {
            const nameWords = element.name.toLowerCase().split(/\s+/);
            const searchWords = words.slice(position, position + nameWords.length);

            if (nameWords.length === searchWords.length && nameWords.every((word, index) => word === searchWords[index])) {
                match = element;
                break;
            }
        }

        // If no element matches, invalid search
        if (!match) {
            return [];
        }
        
        // Update matched elements list
        matchedElements.push(match);

        // Update position by number of words matched
        position += match.name.toLowerCase().split(/\s+/).length;
    }

    return matchedElements;
}

// Initialise Header functionality
function initialiseHeader() {

    Promise.all([
        fetch("data/kanji.json").then(response => response.json()),
        fetch("data/elements.json").then(response => response.json())
    ])

    .then(([kanjiList, elementList]) => {

        const menuToggle = document.querySelector(".menu-toggle");
        const navigation = document.querySelector(".header-navigation");

        const searchToggle = document.querySelector(".search-toggle");
        const searchForm = document.querySelector(".search-form");

        // Mobile navigation
        menuToggle.addEventListener("click", () => {

            const isOpen = navigation.classList.toggle("active");

            menuToggle.setAttribute("aria-expanded", isOpen);
            menuToggle.textContent = isOpen ? "✕" : "☰";

        });

        // Expand and collapse search
        searchToggle.addEventListener("click", () => {
            searchForm.classList.toggle("active");

            if (searchForm.classList.contains("active")) {
                document.getElementById("site-search").focus();
            }
        });

        // Create search form and results container
        searchForm.addEventListener("submit", event => {
            event.preventDefault();

            const searchTerm = document.getElementById("site-search").value.trim().toUpperCase();
            const lowerTerm = searchTerm.toLowerCase();
            const upperTerm = searchTerm.toUpperCase();

            const resultsContainer = document.getElementById("search-results");

            // Log search term for debugging
            if (searchTerm) {
                console.log("Search requested:", searchTerm);
            }

            // Clear previous results
            resultsContainer.innerHTML = "";

            if (!searchTerm) {
                return;
            }

            // Search by element
            const matchingElements = elementList.filter(item => 
                item.id.toUpperCase() === upperTerm || // Check if matches an E-ID
                item.character.includes(searchTerm) || // Check if matches an element
                item.name.toLowerCase().includes(lowerTerm) // Check if matches a keyword
            );

            // Search by kanji
            const matchingKanji = kanjiList.filter(item => 
                item.id.toUpperCase() === upperTerm || // Check if matches a K-ID
                item.character.includes(searchTerm) || // Check if matches a character
                item.keyword.toLowerCase().includes(lowerTerm) // Check if matches a keyword
            );
            
            // Identify elements if element list
            const requestedElements = findElementNames(searchTerm, elementList);
            const requestedElementIds = requestedElements.map(element => element.id)

            console.log("Search term:", searchTerm);
            console.log("Identified elements:", requestedElements);
            console.log("Identified element IDs:", requestedElementIds);

            // Find kanji containing all requested elements
            const matchingElementKanji = requestedElementIds.length > 0 
            ? kanjiList.filter(kanji => 
                requestedElementIds.every(id => kanji.elements.includes(id))
            )
            : [];

            console.log("Matching element kanji:", matchingElementKanji);
            console.log("Matching element kanji count:", matchingElementKanji.length);
            
            // Combine matching kanji without duplicates
            const allMatchingKanji = [
                ...new Map(
                    [...matchingKanji, ...matchingElementKanji].map(kanji => [kanji.id, kanji])
                ).values()
            ];

            // Display matching element page
            matchingElements.forEach(element => {
                const result = document.createElement("a");
                result.href = `element.html?id=${element.id}`;
                result.textContent = `${element.id} - ${element.character} - ${element.name}`;

                resultsContainer.appendChild(result);
            });

            // Display all matching kanji pages
            allMatchingKanji.forEach(kanji => {
                const result = document.createElement("a");
                result.href = `kanji.html?id=${kanji.id}`;
                result.textContent = `${kanji.id} - ${kanji.character} - ${kanji.keyword}`;
                
                resultsContainer.appendChild(result);
            });

            // No results
            if (allMatchingKanji.length === 0 && matchingElements.length === 0) {
                resultsContainer.textContent = "No results found..."
            }

        });
    })

    .catch(error => { // If there's a search error
        console.error("Search data loading error:", error)
    });
}