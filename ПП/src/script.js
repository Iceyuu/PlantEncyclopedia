// id растений для блока «Популярные растения» (порядок сохраняется)
const POPULAR_PLANT_IDS = [1, 2, 3];

const plantsContainer = document.querySelector(".popular-content-row");
const familyContainer = document.querySelector(".family-grid");

// Создаёт элемент с классом и текстом
function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

function createImage(src, alt) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    return img;
}

function createPlantCard(plant, image) {
    const card = createElement("div", "popular-content-wrapper");

    if (image) {
        card.append(createImage(image.path, plant.name));
    }

    const nameSection = createElement("div", "popular-name-section");
    nameSection.append(
        createElement("h3", "", plant.name),
    );

    const link = createElement("a", "", "Подробнее");
    link.href = `plant-card.html?id=${plant.id}`

    const linkWrapper = createElement("div", "popular-link-wrapper");
    linkWrapper.append(link, createImage("assets/arrowright.svg", ""));

    const textWrapper = createElement("div", "popular-text-wrapper");
    textWrapper.append(
        nameSection,
        createElement("p", "", plant.description),
        linkWrapper,
    );

    card.append(textWrapper);
    return card;
}

function createFamilyCard(family) {
    const card = createElement("div");
    card.tabIndex = 0;
    card.setAttribute("role", "link");
    card.style.cursor = "pointer";
    const openFamily = () => { location.href = `catalog.html?family=${family.id}`; };
    card.addEventListener("click", openFamily);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter") openFamily(); });
    const text = createElement("div", "family-grid-text");
    text.append(createElement("h3", "", family.name));
    let attribute;
    const colorCode = Math.floor(Math.random() * 3)
    if (colorCode === 0) {
        attribute = createElement("div", "family-attribute attribute--peach");
    } else if (colorCode === 1) {
        attribute = createElement("div", "family-attribute attribute--yellow");
    } else {
        attribute = createElement("div", "family-attribute attribute--white");
    }
    attribute.append(createElement("p", "", family.description));

    card.append(text, attribute, createImage("assets/chevronright.svg", ""));
    return card;
}

function renderPopularPlants(plants, images) {
    const cards = POPULAR_PLANT_IDS.map((id) =>
        plants.find((plant) => plant.id === id),
    )
        .filter(Boolean) // пропускаем id, которых нет в базе
        .map((plant) => {
            const image = images.find((img) => plant.imageIds?.includes(img.id) && img.priority);
            return createPlantCard(plant, image);
        });

    plantsContainer.replaceChildren(...cards);
}

function renderFamilies(families) {
    familyContainer.replaceChildren(...families.map(createFamilyCard));
}

async function loadData() {
    try {
        const response = await fetch("data.json");

        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }

        const data = await response.json();

        const plantAmount = document.querySelector('.plant-count-wrapper h2');
        const plantCount = data.plants.length;
        plantAmount.textContent = plantCount;
        const imageAmount = document.querySelector('.image-count-wrapper h2');
        const imageCount = data.images.length;
        imageAmount.textContent = imageCount;
        renderPopularPlants(data.plants, data.images);
        renderFamilies(data.plantFamilies);
    } catch (error) {
        console.error("Не удалось загрузить data.json:", error);
        plantsContainer.replaceChildren(
            createElement("p", "", "Не удалось загрузить растения."),
        );
        familyContainer.replaceChildren(
            createElement("p", "", "Не удалось загрузить семейства."),
        );
    }
}

loadData();
