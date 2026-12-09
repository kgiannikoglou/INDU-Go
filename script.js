// PAGE NAVIGATION
const pages = document.querySelectorAll(".page");
const navItems = document.querySelectorAll(".nav-item");
const navigationButtons = document.querySelectorAll("[data-target]");

function showPage(target) {

    // Change visible page
    pages.forEach(page => {
        page.classList.toggle("active", page.id === target);
    });

    // Update active bottom navigation item
    navItems.forEach(item => {
        item.classList.toggle("active", item.dataset.target === target);
    });

    // Initialize the map when its page is opened
    if (target === "map") {
      initializeMap();
    } 

}

// Handle navigation clicks
navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.target);
    });
});

// SERVICE DETAILS NAVIGATION
const serviceButtons = document.querySelectorAll("[data-toggle]");
const serviceDescriptions = document.querySelectorAll(".service-more-content");

serviceButtons.forEach(button => {
    button.addEventListener("click", () => {
        const targetId = button.dataset.toggle;
        const targetDescription = document.getElementById(targetId);

        // Close all other descriptions
        serviceDescriptions.forEach(description => {
            if (description !== targetDescription) {
                description.hidden = true;
            }
        });

        // Toggle selected description
        targetDescription.hidden = !targetDescription.hidden;

        // Update button text
        serviceButtons.forEach(otherButton => {
            otherButton.textContent = "Περισσότερα →";
        });

        if (!targetDescription.hidden) {
            button.textContent = "Λιγότερα ↑";
        }
    });
});
// INTERACTIVE MAP
let mapInstance = null;

function initializeMap() {

    // If the map already exists, refresh its dimensions
    if (mapInstance !== null) {
        mapInstance.invalidateSize();
        return;
    }

    // Create the map
    mapInstance = L.map("map-container").setView(
        [37.98, 23.70],
        10
    );

    // Load OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapInstance);

   // Get information card elements
const infoLabel = document.getElementById("map-info-label");
const infoTitle = document.getElementById("map-info-title");
const infoDescription = document.getElementById("map-info-description");

// Function to update information card
function updateMapInfo(number, location, description) {

    infoLabel.textContent = `INDU Go · Σημείο κάλυψης ${number}`;
    infoTitle.textContent = location;
    infoDescription.textContent = description;

}

// Coverage point 1 – Aspropyrgos (illustrative)
const pointOne = L.marker([38.06, 23.59]).addTo(mapInstance);

pointOne.bindPopup(`
    <strong>INDU Go – Σημείο κάλυψης 01</strong>
    <br>
    Ασπρόπυργος
    <br>
    <small>Ενδεικτικό σημείο τεχνικής κάλυψης.</small>
`);

pointOne.on("click", function() {
    updateMapInfo(
        "01",
        "Ασπρόπυργος",
        "Ενδεικτική τεχνική κάλυψη για συντήρηση, επισκευές και διαγνωστικό έλεγχο βιομηχανικού εξοπλισμού."
    );
});

// Coverage point 2 – Koropi (illustrative)
const pointTwo = L.marker([37.90, 23.87]).addTo(mapInstance);

pointTwo.bindPopup(`
    <strong>INDU Go – Σημείο κάλυψης 02</strong>
    <br>
    Κορωπί
    <br>
    <small>Ενδεικτικό σημείο τεχνικής κάλυψης.</small>
`);

pointTwo.on("click", function() {
    updateMapInfo(
        "02",
        "Κορωπί",
        "Ενδεικτική τεχνική κάλυψη για προληπτική συντήρηση και τεχνική υποστήριξη βιομηχανικών εγκαταστάσεων."
    );
});

}
// MAP SEARCH
const searchInput = document.getElementById("map-search-input");
const searchButton = document.getElementById("map-search-button");

async function searchMapLocation() {

    const searchText = searchInput.value.trim();

    // Check if the input is empty
    if (searchText === "") {
        alert("Παρακαλώ εισάγετε μια περιοχή ή τοποθεσία.");
        return;
    }

    try {

        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchText)}&limit=1`
        );

        const results = await response.json();

        // Check if the location was found
        if (results.length === 0) {
            alert("Δεν βρέθηκε η τοποθεσία. Δοκιμάστε ξανά.");
            return;
        }

        const latitude = parseFloat(results[0].lat);
        const longitude = parseFloat(results[0].lon);

        // Move the map to the searched location
        mapInstance.setView([latitude, longitude], 14);

    } catch (error) {

        alert("Παρουσιάστηκε πρόβλημα κατά την αναζήτηση. Δοκιμάστε ξανά.");

        console.error("Map search error:", error);
    }
}

// Search button click
searchButton.addEventListener("click", searchMapLocation);

// Search by pressing Enter
searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchMapLocation();
    }
});

// DYNAMIC EQUIPMENT SELECTION
const categorySelect = document.getElementById("equipment-category");
const machineSelect = document.getElementById("machine-type");
const machineHint = document.getElementById("machine-hint");

const equipmentTypes = {
    production: [
        "Τόρνος",
        "Φρέζα CNC",
        "Πρέσα",
        "Μηχανή έγχυσης πλαστικών",
        "Σύστημα συγκόλλησης",
        "Ρομποτικό σύστημα συγκόλλησης"
    ],

    handling: [
        "Περονοφόρο όχημα (κλαρκ)",
        "Γερανογέφυρα",
        "Ανυψωτικό σύστημα",
        "Μεταφορική ταινία",
        "Σύστημα αποθήκευσης"
    ],

    energy: [
        "Ηλεκτροκινητήρας",
        "Αντλία",
        "Αεροσυμπιεστής",
        "Λέβητας",
        "Ηλεκτρογεννήτρια"
    ],

    automation: [
        "PLC",
        "Βιομηχανικός αισθητήρας",
        "Ρομποτικός βραχίονας",
        "Σύστημα ελέγχου",
        "Ηλεκτρικός πίνακας αυτοματισμού"
    ],

    packaging: [
        "Μηχανή πλήρωσης",
        "Μηχανή ετικετοποίησης",
        "Μηχανή περιτύλιξης",
        "Μηχανή συσκευασίας",
        "Σύστημα παλετοποίησης"
    ]
};

categorySelect.addEventListener("change", function () {

    const selectedCategory = this.value;

    // Καθαρισμός προηγούμενων επιλογών
    machineSelect.innerHTML = "";

    if (selectedCategory === "") {

        machineSelect.disabled = true;

        machineSelect.innerHTML =
            '<option value="">Επιλέξτε πρώτα κατηγορία</option>';

        machineHint.textContent =
            "Επιλέξτε κατηγορία για να εμφανιστούν οι διαθέσιμοι τύποι μηχανημάτων.";

        return;
    }

    // Ενεργοποίηση dropdown
    machineSelect.disabled = false;

    machineSelect.innerHTML =
        '<option value="">Επιλέξτε τύπο μηχανήματος</option>';

    // Προσθήκη αντίστοιχων μηχανημάτων
    equipmentTypes[selectedCategory].forEach(function (machine) {

        const option = document.createElement("option");

        option.value = machine;
        option.textContent = machine;

        machineSelect.appendChild(option);
    });

    machineHint.textContent =
        "Επιλέξτε τον τύπο μηχανήματος που σας ενδιαφέρει.";
});

// SUPPORT FORM VALIDATION
const supportForm = document.getElementById("support-form");
const errorSummary = document.getElementById("form-error-summary");
const successOverlay = document.getElementById("success-overlay");
const successCloseButton = document.getElementById("success-close-button");

// Clear previous errors
function clearFormErrors() {

    const errorMessages = document.querySelectorAll(".field-error");

    errorMessages.forEach(error => {
        error.textContent = "";
    });

    const invalidFields = document.querySelectorAll(".invalid");

    invalidFields.forEach(field => {
        field.classList.remove("invalid");
    });

    errorSummary.hidden = true;
}

// Show an error for a specific field
function showFormError(fieldId, errorId, message) {

    const field = document.getElementById(fieldId);
    const error = document.getElementById(errorId);

    field.classList.add("invalid");
    error.textContent = message;
}

// Handle form submission
supportForm.addEventListener("submit", function(event) {

    event.preventDefault();

    clearFormErrors();

    let errorCount = 0;
    let firstInvalidField = null;

    function addError(fieldId, errorId, message) {

        showFormError(fieldId, errorId, message);

        errorCount++;

        if (firstInvalidField === null) {
            firstInvalidField = document.getElementById(fieldId);
        }
    }

    // 1. Equipment category
    if (categorySelect.value === "") {

        addError(
            "equipment-category",
            "category-error",
            "Παρακαλώ επιλέξτε κατηγορία εξοπλισμού."
        );
    }

    // 2. Machine type
    if (machineSelect.value === "") {

        addError(
            "machine-type",
            "machine-error",
            "Παρακαλώ επιλέξτε τύπο μηχανήματος."
        );
    }

    // 3. Service type
    const serviceType = document.getElementById("service-type");

    if (serviceType.value === "") {

        addError(
            "service-type",
            "service-error",
            "Παρακαλώ επιλέξτε τύπο υπηρεσίας."
        );
    }

    // 4. Problem description
    const description = document.getElementById("problem-description");

    if (description.value.trim().length < 10) {

        addError(
            "problem-description",
            "description-error",
            "Η περιγραφή πρέπει να περιλαμβάνει τουλάχιστον 10 χαρακτήρες."
        );
    }

    // 5. Priority
    const selectedPriority = document.querySelector(
        'input[name="priority"]:checked'
    );

    if (!selectedPriority) {

        document.getElementById("priority-error").textContent =
            "Παρακαλώ επιλέξτε επίπεδο προτεραιότητας.";

        document.querySelectorAll(".priority-option").forEach(option => {
            option.classList.add("invalid");
        });

        errorCount++;

        if (firstInvalidField === null) {
            firstInvalidField = document.querySelector(
                'input[name="priority"]'
            );
        }
    }


    // 6. Contact name
    const contactName = document.getElementById("contact-name");

    if (contactName.value.trim() === "") {

        addError(
            "contact-name",
            "name-error",
            "Το ονοματεπώνυμο είναι υποχρεωτικό."
        );
    }


    // 7. Phone number
    const phone = document.getElementById("phone");
    const phoneDigits = phone.value.replace(/\D/g, "");
    const phoneFormat = /^[0-9+\s()-]+$/;

    if (
        !phoneFormat.test(phone.value.trim()) ||
        phoneDigits.length < 8 ||
        phoneDigits.length > 15
    ) {

        addError(
            "phone",
            "phone-error",
            "Παρακαλώ εισάγετε έγκυρο αριθμό τηλεφώνου."
        );
    }


    // 8. Email
    const email = document.getElementById("email");

    if (!email.checkValidity() || email.value.trim() === "") {

        addError(
            "email",
            "email-error",
            "Παρακαλώ εισάγετε έγκυρη διεύθυνση email."
        );
    }


    // Check validation results
    if (errorCount > 0) {

        errorSummary.hidden = false;

        errorSummary.querySelector("strong").textContent =
            "Εντοπίστηκαν " + errorCount + " προβλήματα στη φόρμα.";

        errorSummary.querySelector("p").textContent =
            "Ελέγξτε τα πεδία που επισημαίνονται παρακάτω.";

        if (firstInvalidField) {
            firstInvalidField.focus();
        }

        return;
    }


    // Successful submission
    successOverlay.hidden = false;

});

// SUCCESS POPUP
successCloseButton.addEventListener("click", function() {

    successOverlay.hidden = true;

    supportForm.reset();

    // Reset machine dropdown

    machineSelect.innerHTML =
        '<option value="">Επιλέξτε πρώτα κατηγορία</option>';

    machineSelect.disabled = true;

    machineHint.textContent =
        "Επιλέξτε κατηγορία για να εμφανιστούν οι διαθέσιμοι τύποι μηχανημάτων.";

    errorSummary.hidden = true;

});
// LIVE CLOCK
const clockElement = document.getElementById("live-clock");

function updateClock() {
    const now = new Date();

    clockElement.textContent = now.toLocaleTimeString("el-GR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    });
}

updateClock();
setInterval(updateClock, 1000);