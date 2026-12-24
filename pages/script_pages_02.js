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
                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                        <a href="https://wa.me/551532634170" data-telefone="551532634170" class="btn-whats-loja link-dinamico-whats" style="margin-bottom: 0;" target="_blank" rel="noopener noreferrer">
                            <span>💬</span> Loja 1 (Matriz)
                        </a>
                        <a href="https://www.google.com/maps/dir/-23.3570304,-47.6910218/S%C3%A3o+Pedro+-+Materiais+para+Constru%C3%A7%C3%A3o,+R.+Cel.+Eug%C3%AAnio+Motta,+713+-+Centro,+Boituva+-+SP,+18550-000/@-23.3355714,-47.7010298,12.13z/data=!4m9!4m8!1m1!4e1!1m5!1m1!1s0x94c5e3558926d9d1:0x9f55b8bf62a6ac17!2m2!1d-47.6685513!2d-23.2828733?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noopener noreferrer" class="link-maps" style="margin-top: 0;">📍 Ver no Google Maps</a>
                    </div>
                    <div class="info-endereco">
                        <span>R. Cel. Eugênio Motta, 713 - Centro, Boituva - SP, 18550-000</span>
                    </div>
                </div>

                <!-- LOJA 2 -->
                <div class="item-loja">
                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                        <a href="https://wa.me/551533634636" data-telefone="551533634636" class="btn-whats-loja link-dinamico-whats" style="margin-bottom: 0;" target="_blank" rel="noopener noreferrer">
                            <span>💬</span> Loja 2
                        </a>
                        <a href="https://www.google.com/maps/place/S%C3%A3o+Pedro+-+Materiais+para+Constru%C3%A7%C3%A3o/@-23.3006107,-47.6497839,17z/data=!3m1!4b1!4m6!3m5!1s0x94c5e23494cdb29f:0x3650644b2e8496af!8m2!3d-23.3006107!4d-47.6497839!16s%2Fg%2F1tdx574s?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noopener noreferrer" class="link-maps" style="margin-top: 0;">📍 Ver no Google Maps</a>
                    </div>
                    <div class="info-endereco">
                        <span>Av. Zélia de Lima Rosa, 1058 - Pau D'Alho, Boituva - SP, 18550-000</span>
                    </div>
                </div>

                <!-- LOJA 3 -->
                <div class="item-loja">
                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                        <a href="https://wa.me/551533632526" data-telefone="551533632526" class="btn-whats-loja link-dinamico-whats" style="margin-bottom: 0;" target="_blank" rel="noopener noreferrer">
                            <span>💬</span> Loja 3
                        </a>
                        <a href="https://www.google.com/maps/place/S%C3%A3o+Pedro+-+Materiais+para+Constru%C3%A7%C3%A3o/@-23.2868844,-47.6809073,17z/data=!3m1!4b1!4m6!3m5!1s0x94c5e371b20204f7:0x3e1b79ac70073d53!8m2!3d-23.2868893!4d-47.6783324!16s%2Fg%2F11q1d9p0q5?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noopener noreferrer" class="link-maps" style="margin-top: 0;">📍 Ver no Google Maps</a>
                    </div>
                    <div class="info-endereco">
                        <span>Av. Mário Pedro Vercellino, 59 - Jd Primavera, Boituva - SP, 18550-000</span>
                    </div>
                </div>

                <!-- LOJA 4 -->
                <div class="item-loja">
                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                        <a href="https://wa.me/551532661054" data-telefone="551532661054" class="btn-whats-loja link-dinamico-whats" style="margin-bottom: 0;" target="_blank" rel="noopener noreferrer">
                            <span>💬</span> Loja 4
                        </a>
                        <a href="https://www.google.com/maps/place/S%C3%A3o+Pedro+-+Materiais+para+Constru%C3%A7%C3%A3o/@-23.3540517,-47.696038,17z/data=!3m1!4b1!4m6!3m5!1s0x94c5e75e313e1a7d:0xa19114ff3793e429!8m2!3d-23.3540517!4d-47.6934631!16s%2Fg%2F11r8v56prb?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noopener noreferrer" class="link-maps" style="margin-top: 0;">📍 Ver no Google Maps</a>
                    </div>
                    <div class="info-endereco">
                        <span>Av. Paulo Antunes Moreira, 607 - Jardim Santa Cruz, Iperó - SP, 18560-000</span>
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
