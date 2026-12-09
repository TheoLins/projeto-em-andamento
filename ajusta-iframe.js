function avisarAltura() {
    // Garante que o conteúdo interno não esteja cortado por overflow: hidden
    document.documentElement.style.overflow = 'visible';
    document.body.style.overflow = 'visible';
    document.body.style.height = 'auto';

    // Mede a altura real de todo o conteúdo
    const alturaReal = Math.max(
        document.body.scrollHeight,
        document.body.offsetHeight,
        document.documentElement.scrollHeight
    );
    window.parent.postMessage({ tipo: 'alturaIframe', valor: alturaReal }, '*');
}

window.addEventListener('load', avisarAltura);
window.addEventListener('resize', avisarAltura);

// Observa mudanças no tamanho real do conteúdo interno (imagens, buscas, etc.)
const observador = new ResizeObserver(avisarAltura);
observador.observe(document.body);
