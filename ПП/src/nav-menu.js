// Бургер-меню в шапке
(() => {
    const header = document.querySelector('header');
    const button = header?.querySelector('.nav-burger');
    if (!button) return;

    const setOpen = (open) => {
        header.classList.toggle('menu-open', open);
        button.setAttribute('aria-expanded', open);
        button.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };

    button.addEventListener('click', () => setOpen(!header.classList.contains('menu-open')));
    header.querySelectorAll('nav a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', (e) => {
        if (!header.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setOpen(false);
    });
    // При расширении экрана меню сбрасывается
    window.matchMedia('(max-width: 425px)').addEventListener('change', (e) => {
        if (!e.matches) setOpen(false);
    });
})();