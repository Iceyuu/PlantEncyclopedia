(() => {
    // Путь к базе данных
    const DB_URL = 'data.json';

    // key — поле растения, table — справочник в базе с объектами { id, name }
    const FILTERS = [
        { key: 'familyId', table: 'plantFamilies', title: 'Семейство', searchable: true },
        { key: 'careDifficultyId', table: 'careDifficulties', title: 'Сложность ухода' },
        { key: 'lightingLevelId', table: 'lightingLevels', title: 'Освещение' },
        { key: 'wateringRegimeId', table: 'wateringRegimes', title: 'Полив' }
    ];

    const $ = (id) => document.getElementById(id);
    const search = $('plant-search');
    const toggle = $('filter-toggle');
    const menu = $('filter-menu');
    const groups = $('filter-groups');
    const grid = $('plant-grid');
    const title = $('results-title');

    let db = { plants: [] };

    const el = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    };

    const nameOf = (table, id) =>
        db[table]?.find((item) => item.id === id)?.name ?? `Вариант ${id}`;

    const mainImage = (plant) =>
    db.images?.find((i) => plant.imageIds?.includes(i.id) && i.priority);

    const normalize = (text) => text.trim().toLowerCase().replaceAll('ё', 'е');

    // Галочки строятся из справочников базы
    function buildFilters() {
        FILTERS.forEach(({ key, table, title, searchable }) => {
            const items = [...(db[table] ?? [])];
            const options = el('div', 'filter-options');

            items.forEach(({ id, name }) => {
                const label = el('label');
                const input = el('input');
                input.type = 'checkbox';
                input.name = key;
                input.value = id;
                label.append(input, el('span', '', name));
                if (searchable) {
                    const count = db.plants.filter((p) => p[key] === id).length;
                    label.append(el('small', '', String(count)));
                    label.classList.toggle('is-empty', !count);
                }
                options.append(label);
            });

            if (!searchable) {
                const fieldset = el('fieldset');
                fieldset.append(el('legend', '', title), options);
                groups.append(fieldset);
                return;
            }

            // Длинный список: сворачивается, прокручивается и имеет свой поиск
            options.append(...[...options.children].sort((a, b) =>
                a.querySelector('span').textContent.localeCompare(b.querySelector('span').textContent, 'ru')));

            const details = el('details', 'filter-family');
            const summary = el('summary', '', title);
            const selected = el('b');
            selected.id = 'family-selected';
            summary.append(selected);

            const field = el('input', 'family-search');
            field.type = 'search';
            field.placeholder = 'Найти семейство';
            field.setAttribute('aria-label', 'Найти семейство');
            const empty = el('p', 'family-empty', 'Такого семейства нет');
            empty.hidden = true;

            field.addEventListener('input', () => {
                const query = normalize(field.value);
                let visible = 0;
                [...options.children].forEach((label) => {
                    label.hidden = !normalize(label.querySelector('span').textContent).includes(query);
                    if (!label.hidden) visible++;
                });
                empty.hidden = visible > 0;
            });

            details.append(summary, field, options, empty);
            groups.append(details);
        });
    }

    function createCard(plant) {
        const outerLink = el('a');
        outerLink.href = `plant-card.html?id=${plant.id}`;
        const card = el('div', 'search-content-wrapper');
        const photo = el('img');
        photo.src = mainImage(plant)?.path ?? '';
        photo.alt = plant.name;

        const body = el('div', 'search-text-section');
        const header = el('div', 'search-text-header');
        const arrow = el('img');
        arrow.src = 'assets/chevronright.svg';
        arrow.alt = '';
        header.append(el('h3', '', plant.name), arrow);

        body.append(
            header,
            el('p', '', plant.description),
            el('div', 'family-attribute search-attribute', nameOf('plantFamilies', plant.familyId))
        );
        card.append(photo, body);
        outerLink.append(card);
        return outerLink;
    }

    function plural(n) {
        if (n % 10 === 1 && n % 100 !== 11) return 'растение';
        if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return 'растения';
        return 'растений';
    }

    function applyUrlParams() {
        const params = new URLSearchParams(location.search);
        search.value = params.get('q') ?? '';
        const families = params.getAll('family');
        groups.querySelectorAll('input[name="familyId"]').forEach((i) => {
            i.checked = families.includes(i.value);
        });
        if (families.length) groups.querySelector('.filter-family').open = true;
    }

    function update() {
        const query = normalize(search.value);
        const checked = [...groups.querySelectorAll('input:checked')];
        toggle.querySelector('p').textContent = checked.length ? `Фильтры (${checked.length})` : 'Фильтры';

        // Внутри группы «или», между группами «и»
        const found = db.plants.filter((plant) =>
            normalize(plant.name).startsWith(query) &&
            FILTERS.every(({ key }) => {
                const selected = checked.filter((i) => i.name === key).map((i) => Number(i.value));
                return !selected.length || selected.includes(plant[key]);
            })
        );

        const families = checked.filter((i) => i.name === 'familyId').length;
        const counter = $('family-selected');
        if (counter) counter.textContent = families ? `выбрано: ${families}` : '';

        grid.replaceChildren(...found.map(createCard));

        if (!query && !checked.length) title.textContent = 'Все растения';
        else if (!found.length) title.textContent = 'Ничего не найдено';
        else title.textContent = `Найдено: ${found.length} ${plural(found.length)}`;
    }

    function setMenu(open) {
        menu.hidden = !open;
        toggle.setAttribute('aria-expanded', open);
    }

    toggle.addEventListener('click', () => setMenu(menu.hidden));
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setMenu(false);
    });
    search.addEventListener('input', update);
    groups.addEventListener('change', update);
    $('filter-reset').addEventListener('click', () => {
        groups.querySelectorAll('input[type="checkbox"]').forEach((i) => (i.checked = false));
        const field = groups.querySelector('.family-search');
        if (field) {
            field.value = '';
            field.dispatchEvent(new Event('input'));
        }
        update();
    });

    fetch(DB_URL)
        .then((response) => {
            if (!response.ok) throw new Error(response.status);
            return response.json();
        })
        .then((data) => {
            db = data;
            buildFilters();
            applyUrlParams();
            update();
        })
        .catch((error) => {
            console.error(error);
            title.textContent = 'Не удалось загрузить растения';
        });
})();