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

            const resultsContainer = document.getElementById(elementId="search-results");

            // Log search term for debugging
            if (searchTerm) {
                console.log("Search requested:", searchTerm);
            }

            // Clear previous results
            resultsContainer.innerHTML = "";

            if (!searchTerm) {
                return;
            }

            // Search by kanji
            const matchingKanji = kanjiList.filter(item => 
                item.id.toUpperCase() === upperTerm || // Check if matches a K-ID
                item.character.includes(searchTerm) || // Check if matches a character
                item.keyword.toLowerCase().includes(lowerTerm) // Check if matches a keyword
            );
            
            // Search by element
            const matchingElements = elementList.filter(item => 
                item.id.toUpperCase() === upperTerm || // Check if matches an E-ID
                item.character.includes(searchTerm) || // Check if matches an element
                item.name.toLowerCase().includes(lowerTerm) // Check if matches a keyword
            );

            // Display matching kanji page
            matchingKanji.forEach(kanji => {
                const result = document.createElement("a");
                result.href = `kanji.html?id=${kanji.id}`;
                result.textContent = `${kanji.id} - ${kanji.character} - ${kanji.keyword}`;
                
                resultsContainer.appendChild(result);
            });

            // Display matching element page
            matchingElements.forEach(element => {
                const result = document.createElement("a");
                result.href = `element.html?id=${element.id}`;
                result.textContent = `${element.id} - ${element.character} - ${element.name}`;

                resultsContainer.appendChild(result);
            });

            // No results
            if (matchingKanji.length === 0 && matchingElements.length === 0) {
                resultsContainer.textContent = "No results found..."
            }

        });
    })

    .catch(error => { // If there's a search error
        console.error("Search data loading error:", error)
    });
}