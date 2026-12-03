function avisarAltura() {
    // Mede apenas a altura real do conteúdo (sem considerar a altura esticada do iframe)
    const alturaReal = Math.max(
        document.body.scrollHeight,
        document.body.offsetHeight
    );
    window.parent.postMessage({ tipo: 'alturaIframe', valor: alturaReal }, '*');
}

window.addEventListener('load', avisarAltura);
window.addEventListener('resize', avisarAltura);

// Observa mudanças no tamanho real do conteúdo interno
const observador = new ResizeObserver(avisarAltura);
observador.observe(document.body);
