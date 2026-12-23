// Поиск в шапке и на главной: переход в каталог с запросом в адресе
(() => {
    const goToCatalog = (query) => {
        const q = query.trim();
        location.href = q ? `catalog.html?q=${encodeURIComponent(q)}` : 'catalog.html';
    };

    const bind = (input, button) => {
        if (!input) return;
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') goToCatalog(input.value);
        });
        button?.addEventListener('click', () => goToCatalog(input.value));
    };

    bind(document.querySelector('.true-nav-search input'));

    // Большой поиск с кнопкой «Найти» — только на главной
    const main = document.querySelector('.main-search');
    if (main) bind(main.querySelector('input'), main.querySelector('button'));
})();