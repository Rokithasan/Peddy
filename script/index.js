
const loader = document.getElementById("loader");
const minDelay = new Promise(resolve => setTimeout(resolve, 2000));
const categoryContainer = document.getElementById("category-container");
const petContainer = document.getElementById("pet-container");
const favouritePetGrid = document.getElementById("favourite-pet-grid");
let allPets = [];



// Load All Pet Categories
async function allPetCategories() {

    // show loader
    loader.classList.remove("hidden");

    try {
        const response = await fetch("https://openapi.programming-hero.com/api/peddy/categories");
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        await minDelay;
        displayAllPetCategories(data.categories);
    } catch (error) {
        console.error('Error fetching pet categories:', error);
        await minDelay;
    }
    // hide loader
    finally {
        loader.classList.add("hidden");
    }
}

// Fetches data of pets under a specific category
async function petByCategories() {

    // show loader
    loader.classList.remove("hidden");

    try {
        const response = await fetch("https://openapi.programming-hero.com/api/peddy/pets");
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        await minDelay;

        // store globally
        allPets = data.pets;

        // optionally display all initially
        displayPets(allPets);

    } catch (error) {
        console.error('Error fetching pets:', error);
        await minDelay;
    }

    // hide loader
    finally {
        loader.classList.add("hidden");
    }
}

// Display All Pet Categories
function displayAllPetCategories(petCategory) {

    categoryContainer.innerHTML = "";

    for (let pet of petCategory) {

        // Create a div for each category
        const categoryDiv = document.createElement("div");

        categoryDiv.className =
            `flex flex-col 
            items-center 
            bg-white 
            inset-ring-1 
            inset-ring-green-500/30 
            rounded-sm 
            cursor-pointer
            p-4
            `;

        // Add category content
        categoryDiv.innerHTML = `
        <div class="flex items-center gap-2 ">
            <img src="${pet.category_icon}" alt="${pet.category}" class="w-12 h-12 object-contain" />
            <h3 class="text-lg font-bold text-black-700">${pet.category}</h3>
        </div>
        `;

        // Add click event for active functionality
        categoryDiv.addEventListener("click", function () {

            // remove active class from all
            removeActiveClass();

            // add active class to clicked div
            this.classList.add("active");

            const filteredPets = allPets
                .filter(p => p.category === pet.category)
                .sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));

            displayPets(filteredPets);

        });

        // Append to container
        categoryContainer.appendChild(categoryDiv);
    }
}

// Display pets inside #pet-container
function displayPets(pets) {

    // clear previous data
    petContainer.innerHTML = "";

    if (!pets || pets.length === 0) {
        petContainer.innerHTML = `
        <div class="col-span-full flex flex-col justify-center items-center text-center py-6">
            <img src="asset/err.webp" 
                 alt="No pets found" 
                 class="w-auto h-auto max-w-[300px] object-contain mb-4">
            <p class="text-sm text-gray-600 max-w-md">
                It is a long established fact that a reader will be distracted by the readable content of a page when
                looking at its layout. The point of using Lorem Ipsum is that it has a.
            </p>
        </div>
    `;
        return;
    }

    pets.forEach(pet => {
        const { image, pet_name, breed, category, gender, date_of_birth, price, vaccinated_status } = pet;

        const petCard = document.createElement("div");
        petCard.className = "bg-white rounded-xl shadow p-4";

        petCard.innerHTML = `
            <img src="${image}" alt="${pet_name}" class="w-full h-48 object-cover rounded-lg">
            <h3 class="text-lg font-semibold mt-2">${pet_name || "Unnamed"}</h3>
            <p class="text-sm text-gray-600">${breed || category} • ${gender || "N/A"}</p>
            <p class="text-sm text-gray-500">DOB: ${date_of_birth || "Unknown"}</p>
            <p class="text-lg font-bold mt-2">${price ? `$${price}` : "Price not available"}</p>
            <span class="inline-block mt-2 px-2 py-1 text-xs rounded 
                ${vaccinated_status === "Fully" ? "bg-green-100 text-green-600" :
                vaccinated_status === "Partially" ? "bg-yellow-100 text-yellow-600" :
                    "bg-red-100 text-red-600"}">
                ${vaccinated_status || "Not Vaccinated"}
            </span>

            <div class="flex gap-8 items-center text-center rounded-xl shadow p-4">

               <button  class="like-btn btn rounded-md border-1 border-teal-700 text-teal-700 bg-transparent px-4 py-2 transition">    

                 <img src="asset/like.png" 
                 alt="No pets found" 
                 class="max-w-[15px] object-contain">

                  </button>
               <button class="adopt-btn btn rounded-md border-1 border-teal-700 text-teal-700 bg-transparent px-4 py-2  transition"> Adopt </button>
               <button class="details-btn btn rounded-md border-1 border-teal-700 text-teal-700 bg-transparent px-4 py-2 transition"> Details </button>
            </div>  
        `;

        // Like button click event
        const likeBtn = petCard.querySelector(".like-btn");
        likeBtn.addEventListener("click", () => {
            addToFavouriteSection(pet);
        });

        // Adopt button
        const adoptBtn = petCard.querySelector(".adopt-btn");
        adoptBtn.addEventListener("click", () => {
            startAdoption(adoptBtn);
        });

        // Details button click event
        petCard.querySelector(".details-btn").addEventListener("click", () => {
            openPetModal(pet);
        });

        petContainer.appendChild(petCard);
    });
}

// ➡️ Add liked pets into Favourite Pets section
function addToFavouriteSection(pet) {

    const likedPet = document.createElement("div");
    likedPet.className = "bg-white rounded-lg shadow p-2 flex justify-center";

    likedPet.innerHTML = `
        <img src="${pet.image}" 
             alt="${pet.pet_name}" 
             class="w-20 h-20 object-cover rounded-md">
    `;
    favouritePetGrid.appendChild(likedPet);
}

// ➡️ Adoption countdown process
function startAdoption(button) {
    let countdown = 3;
    button.disabled = true;

    // disable during countdown
    button.textContent = countdown;

    const interval = setInterval(() => {
        countdown--;
        if (countdown > 0) {
            button.textContent = countdown;
        } else {
            clearInterval(interval);
            button.textContent = "Adopted";
            button.classList.remove("border-teal-700", "hover:bg-teal-700");
            button.classList.add("bg-gray-400", "text-teal-700", "cursor-not-allowed");
        }
    }, 1000);
}

function sortByPrice() {

    const sortPriceBtn = document.getElementById("sort-price-btn");
    sortPriceBtn.addEventListener("click", () => {
        // Make sure there are pets to sort
        if (!allPets || allPets.length === 0) return;

        // Sort all pets by descending price
        const sortedPets = [...allPets].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));

        // Display sorted pets
        displayPets(sortedPets);
    });
}


// Function to open modal with full pet info
function openPetModal(pet) {
    const modal = document.getElementById("petModal");
    const modalContent = document.getElementById("modalContent");

    // Format date nicely
    const dob = pet.date_of_birth ? new Date(pet.date_of_birth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "N/A";

    modalContent.innerHTML = `
        <img src="${pet.image}" alt="${pet.pet_name}" class="w-full h-48 object-cover rounded-lg mb-4">
        <h2 class="text-xl font-bold text-gray-800 mb-2">${pet.pet_name || "Unknown Pet"}</h2>
        <p class="text-gray-600"><strong>Breed:</strong> ${pet.breed || "N/A"}</p>
        <p class="text-gray-600"><strong>Category:</strong> ${pet.category || "N/A"}</p>
        <p class="text-gray-600"><strong>Gender:</strong> ${pet.gender || "N/A"}</p>
        <p class="text-gray-600"><strong>Date of Birth:</strong> ${dob}</p>
        <p class="text-gray-600"><strong>Vaccinated:</strong> ${pet.vaccinated_status || "N/A"}</p>
        <p class="text-gray-600"><strong>Price:</strong> $${pet.price || "N/A"}</p>
        <div class="mt-3 p-3 bg-gray-100 rounded-md text-sm text-gray-700">
            <strong>Details:</strong> ${pet.pet_details || "No additional information."}
        </div>
    `;
    modal.classList.remove("hidden");
}
// Close modal
document.getElementById("closeModal").addEventListener("click", () => {
    document.getElementById("petModal").classList.add("hidden");
});

// Close modal when clicking outside
document.getElementById("petModal").addEventListener("click", (e) => {
    if (e.target.id === "petModal") {
        e.target.classList.add("hidden");
    }
});

document.addEventListener("DOMContentLoaded", () => {
    sortByPrice();
});

// Remove Active Class
function removeActiveClass() {
    const activeDivs = document.getElementsByClassName("active");
    // Convert HTMLCollection to array because we will remove class while looping
    Array.from(activeDivs).forEach(div => div.classList.remove("active"));
}


allPetCategories();

petByCategories();



