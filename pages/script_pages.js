// ================= CRIA O MODAL AUTOMATICAMENTE SE NÃO EXISTIR NO HTML =================
function garantirEstruturaModal() {
    let modal = document.getElementById('modalOrcamento');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modalOrcamento';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-box">
            <button class="btn-fechar-modal" type="button" onclick="fecharModal()">&times;</button>
            <h3>Escolha a loja mais perto de você</h3>
            <p class="modal-subtitulo" id="produtoSelecionadoTexto">Solicitar orçamento</p>

            <div class="lista-lojas">
                <!-- LOJA 1 -->
                <div class="item-loja">
                    <a href="https://wa.me" data-telefone="551532634170" class="btn-whats-loja link-dinamico-whats" target="_blank" rel="noopener noreferrer">
                        <span>💬</span> Loja 1 (Matriz)
                    </a>
                    <div class="info-endereco">
                        <span>R. Cel. Eugênio Motta, 713 - Centro, Boituva - SP, 18550-000</span><br>
                        <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps">📍 Ver no Google Maps</a>
                    </div>
                </div>

                <!-- LOJA 2 -->
                <div class="item-loja">
                    <a href="https://wa.me" data-telefone="551533634636" class="btn-whats-loja link-dinamico-whats" target="_blank" rel="noopener noreferrer">
                        <span>💬</span> Loja 2
                    </a>
                    <div class="info-endereco">
                        <span>Av. Zélia de Lima Rosa, 1058 - Pau D'Alho, Boituva - SP, 18550-000</span><br>
                        <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps">📍 Ver no Google Maps</a>
                    </div>
                </div>

                <!-- LOJA 3 -->
                <div class="item-loja">
                    <a href="https://wa.me" data-telefone="551533632526" class="btn-whats-loja link-dinamico-whats" target="_blank" rel="noopener noreferrer">
                        <span>💬</span> Loja 3
                    </a>
                    <div class="info-endereco">
                        <span>Av. Mário Pedro Vercellino, 59 - Jd Primavera, Boituva - SP, 18550-000</span><br>
                        <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps">📍 Ver no Google Maps</a>
                    </div>
                </div>

                <!-- LOJA 4 -->
                <div class="item-loja">
                    <a href="https://wa.me" data-telefone="551532661054" class="btn-whats-loja link-dinamico-whats" target="_blank" rel="noopener noreferrer">
                        <span>💬</span> Loja 4
                    </a>
                    <div class="info-endereco">
                        <span>Av. Paulo Antunes Moreira, 607 - Jardim Santa Cruz, Iperó - SP, 18560-000</span><br>
                        <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps">📍 Ver no Google Maps</a>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    return modal;
}

// ================= FUNÇÕES GLOBAIS DE ABERTURA E FECHAMENTO =================
window.fecharModal = function() {
    const modal = document.getElementById('modalOrcamento');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('ativo');
    }
};

window.fecharModalFora = function(event) {
    const modal = document.getElementById('modalOrcamento');
    if (event && event.target === modal) {
        window.fecharModal();
    }
};

window.abrirModalLoja = function(nomeProduto, elementoReferencia) {
    const modal = garantirEstruturaModal();
    const caixaModal = modal.querySelector('.modal-box');
    const textoSubtitulo = document.getElementById('produtoSelecionadoTexto');
    const linksWhats = modal.querySelectorAll('.link-dinamico-whats');

    // Atualiza o subtítulo com o nome do produto
    if (textoSubtitulo) {
        textoSubtitulo.textContent = nomeProduto ? `Orçamento: ${nomeProduto}` : 'Solicitar orçamento';
    }

    // Monta a URL correta: https://wa.me...
    const mensagem = nomeProduto 
        ? `Olá! Gostaria de solicitar um orçamento para: ${nomeProduto}`
        : 'Olá! Gostaria de solicitar um orçamento.';
    const mensagemCodificada = encodeURIComponent(mensagem);

    linksWhats.forEach((link) => {
        const telefone = link.getAttribute('data-telefone');
        if (telefone) {
            link.setAttribute('href', 'https://wa.me/' + telefone + '?text=' + mensagemCodificada);
        }
    });

    // Configura o posicionamento centralizado na horizontal e alinhado ao produto
    document.body.style.position = 'relative';
    modal.style.position = 'absolute';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.alignItems = 'flex-start';
    modal.style.justifyContent = 'center';
    modal.style.display = 'flex';
    modal.classList.add('ativo');

    // Calcula a altura do card clicado para posicionar o modal bem em cima dele
    if (caixaModal && elementoReferencia) {
        const card = elementoReferencia.closest('.produto-card, .card-produto') || elementoReferencia;
        const rectProduto = card.getBoundingClientRect();
        const rectBody = document.body.getBoundingClientRect();
        const distanciaDoTopo = Math.round(rectProduto.top - rectBody.top);

        caixaModal.style.marginTop = Math.max(10, distanciaDoTopo) + 'px';
    }
};

// ================= INICIALIZAÇÃO E EVENTOS DE CLIQUE =================
document.addEventListener('DOMContentLoaded', () => {
    const modal = garantirEstruturaModal();

    document.addEventListener('click', function(e) {
        // 1. Fecha ao clicar no botão "×" ou no fundo escuro fora da caixa
        if (e.target.closest('.btn-fechar-modal') || e.target === modal) {
            e.preventDefault();
            window.fecharModal();
            return;
        }

        // 2. Intercepta cliques nos botões "Solicitar Orçamento"
        const botao = e.target.closest('.btn-orcamento, button, a');
        if (!botao) return;

        if (botao.textContent.trim().toLowerCase().includes('solicitar orçamento')) {
            e.preventDefault();

            const card = botao.closest('.produto-card, .card-produto') || botao.parentElement;
            const tituloProduto = card ? (card.querySelector('h3')?.textContent.trim() || '') : '';

            window.abrirModalLoja(tituloProduto, card);
        }
    });

    // Fecha ao pressionar ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') window.fecharModal();
    });
});
