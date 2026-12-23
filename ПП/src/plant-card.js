(() => {
    const DB_URL = 'data.json';
    const $ = (id) => document.getElementById(id);

    // id берём из адреса: plant-card.html?id=1
    const id = Number(new URLSearchParams(location.search).get('id'));

    const nameOf = (db, table, itemId) =>
        db[table]?.find((item) => item.id === itemId)?.name ?? '—';

    // Главное фото растения — то, у которого есть priority
    const mainImage = (db, plant) =>
        db.images?.find((i) => plant.imageIds?.includes(i.id) && i.priority);

    // Все фото растения: главное первым, остальные в порядке imageIds
    const galleryOf = (db, plant) => {
        const list = (plant.imageIds ?? [])
            .map((imageId) => db.images?.find((i) => i.id === imageId))
            .filter(Boolean);
        return list.sort((a, b) => Boolean(b.priority) - Boolean(a.priority));
    };

    const ICONS = {
        prev: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
        next: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
        close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    };

    function openGallery(list) {
        const opener = document.activeElement;
        const many = list.length > 1;
        let index = 0;

        const overlay = document.createElement('div');
        overlay.className = 'pg-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Галерея');
        // Статичная разметка без данных из базы
        overlay.innerHTML = `
            <div class="pg-window">
                <button class="pg-close" type="button" aria-label="Закрыть">${ICONS.close}</button>
                <button class="pg-arrow pg-prev" type="button" aria-label="Предыдущее фото" ${many ? '' : 'hidden'}>${ICONS.prev}</button>
                <button class="pg-arrow pg-next" type="button" aria-label="Следующее фото" ${many ? '' : 'hidden'}>${ICONS.next}</button>
                <img class="pg-img" alt="">
                <div class="pg-footer"><div class="pg-caption"></div><div class="pg-counter" ${many ? '' : 'hidden'}></div></div>
            </div>`;

        const img = overlay.querySelector('.pg-img');
        const caption = overlay.querySelector('.pg-caption');
        const counter = overlay.querySelector('.pg-counter');

        function show(i) {
            index = (i + list.length) % list.length;
            const item = list[index];
            img.classList.add('is-changing');
            const done = () => img.classList.remove('is-changing');
            img.onload = done;
            img.onerror = done;
            img.src = item.path;
            img.alt = item.alt || '';
            caption.textContent = item.alt || '';
            counter.textContent = `${index + 1} / ${list.length}`;
        }

        function onKey(e) {
            if (e.key === 'Escape') close();
            else if (many && e.key === 'ArrowLeft') show(index - 1);
            else if (many && e.key === 'ArrowRight') show(index + 1);
        }

        function close() {
            document.removeEventListener('keydown', onKey);
            document.body.classList.remove('pg-lock');
            overlay.remove();
            opener?.focus?.();
        }

        // Клик по тёмному фону закрывает, клик по окну — нет
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) close();
        });
        overlay.querySelector('.pg-close').addEventListener('click', close);
        overlay.querySelector('.pg-prev').addEventListener('click', () => show(index - 1));
        overlay.querySelector('.pg-next').addEventListener('click', () => show(index + 1));
        document.addEventListener('keydown', onKey);

        show(0);
        document.body.classList.add('pg-lock');
        document.body.append(overlay);
        overlay.querySelector('.pg-close').focus();
    }

    function showError(message) {
        document.title = 'Растение не найдено — Plantpedia';
        const text = document.createElement('p');
        text.textContent = message;
        $('plant-main').replaceChildren(text);
    }

    function render(db, plant) {
        const family = nameOf(db, 'plantFamilies', plant.familyId);
        const image = mainImage(db, plant);
        const photo = $('plant-image');

        document.title = `${plant.name} — Plantpedia`;
        photo.src = image?.path ?? '';
        photo.alt = plant.name;

        const list = galleryOf(db, plant);
        if (list.length) {
            photo.classList.add('is-zoomable');
            photo.tabIndex = 0;
            photo.setAttribute('role', 'button');
            photo.addEventListener('click', () => openGallery(list));
            photo.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openGallery(list);
                }
            });
        }

        $('plant-family-label').textContent = family.toUpperCase();
        $('plant-name').textContent = plant.name;
        $('plant-description').textContent = plant.description;
        $('plant-family').textContent = family;
        $('plant-lighting').textContent = nameOf(db, 'lightingLevels', plant.lightingLevelId);
        $('plant-watering').textContent = nameOf(db, 'wateringRegimes', plant.wateringRegimeId);
        $('plant-difficulty').textContent = nameOf(db, 'careDifficulties', plant.careDifficultyId);
        $('plant-temperature').textContent = plant.temperature;
        $('plant-humidity').textContent = plant.humidity;
        $('plant-care').textContent = plant.careRecommendations;
    }

    fetch(DB_URL)
        .then((response) => {
            if (!response.ok) throw new Error(response.status);
            return response.json();
        })
        .then((db) => {
            const plant = db.plants.find((p) => p.id === id);
            if (plant) render(db, plant);
            else showError('Такого растения нет в каталоге.');
        })
        .catch((error) => {
            console.error(error);
            showError('Не удалось загрузить данные растения.');
        });
})();