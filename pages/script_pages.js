// ================= GERENCIAMENTO DO CARRINHO E DADOS DO CLIENTE =================
const CHAVE_STORAGE = 'orcamento_sao_pedro_itens';
const CHAVE_CLIENTE = 'orcamento_sao_pedro_cliente';

function obterItensOrcamento() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_STORAGE)) || [];
    } catch (e) {
        return [];
    }
}

function salvarItensOrcamento(itens) {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));
    atualizarPainelLateral();
}

function obterDadosCliente() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_CLIENTE)) || { nome: '', telefone: '', endereco: '' };
    } catch (e) {
        return { nome: '', telefone: '', endereco: '' };
    }
}

function salvarDadosCliente() {
    const inputNome = document.getElementById('clienteNomeOrcamento');
    const inputTel = document.getElementById('clienteTelOrcamento');
    const inputEnd = document.getElementById('clienteEndOrcamento');
    const dados = {
        nome: inputNome ? inputNome.value.trim() : '',
        telefone: inputTel ? inputTel.value.trim() : '',
        endereco: inputEnd ? inputEnd.value.trim() : ''
    };
    localStorage.setItem(CHAVE_CLIENTE, JSON.stringify(dados));
    atualizarLinksWhatsAppPainel();
}

function adicionarItemOrcamento(codigo, nome, embalagem) {
    const itens = obterItensOrcamento();
    const existente = itens.find(item => item.nome === nome && item.codigo === codigo);

    if (existente) {
        existente.qtd += 1;
    } else {
        itens.push({
            codigo: codigo || '-',
            nome: nome,
            embalagem: embalagem || '',
            qtd: 1
        });
    }
    salvarItensOrcamento(itens);
    abrirPainelLateral();
}

window.alterarQuantidadeItem = function(index, delta) {
    const itens = obterItensOrcamento();
    if (!itens[index]) return;

    itens[index].qtd += delta;
    if (itens[index].qtd <= 0) {
        itens.splice(index, 1);
    }
    salvarItensOrcamento(itens);
};

window.limparOrcamento = function() {
    localStorage.removeItem(CHAVE_STORAGE);
    atualizarPainelLateral();
};

// ================= SUBSTITUI "SOB CONSULTA" PELO BOTÃO "+ ADICIONAR AO ORÇAMENTO" =================
function transformarSobConsultaEmBotoes() {
    const linhasPreco = document.querySelectorAll('.linha-preco');

    linhasPreco.forEach((linha) => {
        const strong = linha.querySelector('strong');
        if (!strong) return;

        const texto = strong.textContent.trim().toLowerCase();
        if (texto === 'sob consulta' || texto === 'sobre consulta') {
            const card = linha.closest('.card-produto, .produto-card');
            const nomeProduto = card ? (card.querySelector('h3')?.textContent.trim() || 'Produto') : 'Produto';
            const codigoProduto = card ? (card.querySelector('.codigo-produto')?.textContent.replace(/cód\.?/i, '').trim() || '') : '';
            const embalagem = linha.querySelector('span')?.textContent.trim() || '';

            const btnAdd = document.createElement('button');
            btnAdd.type = 'button';
            btnAdd.className = 'btn-add-orcamento';
            btnAdd.innerHTML = '<span>+</span> Adicionar ao Orçamento';

            btnAdd.addEventListener('click', (e) => {
                e.preventDefault();
                adicionarItemOrcamento(codigoProduto, nomeProduto, embalagem);

                const textoOriginal = btnAdd.innerHTML;
                btnAdd.innerHTML = '✔ Adicionado!';
                btnAdd.classList.add('adicionado');
                setTimeout(() => {
                    btnAdd.innerHTML = textoOriginal;
                    btnAdd.classList.remove('adicionado');
                }, 900);
            });

            strong.replaceWith(btnAdd);
        }
    });
}

// ================= PAINEL LATERAL DIREITO (COMPACTO + DADOS DO CLIENTE) =================
function criarPainelLateral() {
    if (document.getElementById('painelOrcamentoDireita')) return;

    const botaoMinimizado = document.createElement('button');
    botaoMinimizado.id = 'btnAbrirPainelDireita';
    botaoMinimizado.type = 'button';
    botaoMinimizado.className = 'btn-aba-orcamento-direita';
    botaoMinimizado.innerHTML = '📋 Orçamento (<span id="badgeQtdDireita">0</span>)';
    botaoMinimizado.onclick = abrirPainelLateral;
    document.body.appendChild(botaoMinimizado);

    const clienteSalvo = obterDadosCliente();

    const painel = document.createElement('aside');
    painel.id = 'painelOrcamentoDireita';
    painel.className = 'painel-orcamento-direita';
    painel.innerHTML = `
        <div class="painel-direita-topo">
            <div>
                <h3>📋 Seu Orçamento</h3>
                <small id="subtituloQtdDireita">0 itens adicionados</small>
            </div>
            <button type="button" class="btn-minimizar-painel" title="Minimizar" onclick="minimizarPainelLateral()">&raquo;</button>
        </div>

        <div id="listaItensCarrinhoContainer" class="painel-direita-lista"></div>

        <div class="painel-direita-rodape">
            <div class="campos-cliente-orcamento">
                <input type="text" id="clienteNomeOrcamento" placeholder="Seu nome" value="${(clienteSalvo.nome || '').replace(/"/g, '&quot;')}">
                <input type="tel" id="clienteTelOrcamento" placeholder="Seu WhatsApp / Telefone" value="${(clienteSalvo.telefone || '').replace(/"/g, '&quot;')}">
                <input type="text" id="clienteEndOrcamento" placeholder="Seu endereço / bairro" value="${(clienteSalvo.endereco || '').replace(/"/g, '&quot;')}">
            </div>

            <div class="acoes-pdf-carrinho">
                <button type="button" class="btn-gerar-pdf" onclick="baixarPDFOrcamento()">
                    📄 Gerar / Salvar PDF
                </button>
                <button type="button" class="btn-limpar-lista" onclick="limparOrcamento()">
                    🗑️ Limpar
                </button>
            </div>

            <p class="titulo-lojas-direita">Enviar para a loja mais próxima:</p>
            <div class="lista-lojas-compacta">
                <div style="display:flex; gap:4px;">
                    <a href="https://wa.me" data-telefone="551532634170" class="btn-whats-loja link-carrinho-whats" target="_blank" rel="noopener noreferrer">
                        💬 Loja 1 (Matriz)
                    </a>
                    <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps" title="Ver Loja 1 no Google Maps" style="padding:4px 7px; margin:0; display:flex; align-items:center;">📍</a>
                </div>

                <div style="display:flex; gap:4px;">
                    <a href="https://wa.me" data-telefone="551533634636" class="btn-whats-loja link-carrinho-whats" target="_blank" rel="noopener noreferrer">
                        💬 Loja 2 (Pau D'Alho)
                    </a>
                    <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps" title="Ver Loja 2 no Google Maps" style="padding:4px 7px; margin:0; display:flex; align-items:center;">📍</a>
                </div>

                <div style="display:flex; gap:4px;">
                    <a href="https://wa.me" data-telefone="551533632526" class="btn-whats-loja link-carrinho-whats" target="_blank" rel="noopener noreferrer">
                        💬 Loja 3 (Jd. Primavera)
                    </a>
                    <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps" title="Ver Loja 3 no Google Maps" style="padding:4px 7px; margin:0; display:flex; align-items:center;">📍</a>
                </div>

                <div style="display:flex; gap:4px;">
                    <a href="https://wa.me" data-telefone="551532661054" class="btn-whats-loja link-carrinho-whats" target="_blank" rel="noopener noreferrer">
                        💬 Loja 4 (Iperó)
                    </a>
                    <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps" title="Ver Loja 4 no Google Maps" style="padding:4px 7px; margin:0; display:flex; align-items:center;">📍</a>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(painel);

    document.getElementById('clienteNomeOrcamento').addEventListener('input', salvarDadosCliente);
    document.getElementById('clienteTelOrcamento').addEventListener('input', salvarDadosCliente);
    document.getElementById('clienteEndOrcamento').addEventListener('input', salvarDadosCliente);

    atualizarPainelLateral();
}

window.abrirPainelLateral = function() {
    const painel = document.getElementById('painelOrcamentoDireita');
    const aba = document.getElementById('btnAbrirPainelDireita');
    if (painel) painel.classList.add('aberto');
    if (aba) aba.style.display = 'none';
};

window.minimizarPainelLateral = function() {
    const painel = document.getElementById('painelOrcamentoDireita');
    const aba = document.getElementById('btnAbrirPainelDireita');
    const itens = obterItensOrcamento();
    if (painel) painel.classList.remove('aberto');
    if (aba && itens.length > 0) aba.style.display = 'flex';
};

function atualizarLinksWhatsAppPainel() {
    const painel = document.getElementById('painelOrcamentoDireita');
    if (!painel) return;

    const itens = obterItensOrcamento();
    const cliente = obterDadosCliente();

    let cabecalhoCliente = '';
    if (cliente.nome || cliente.telefone || cliente.endereco) {
        const partes = [];
        if (cliente.nome) partes.push(`*Cliente:* ${cliente.nome}`);
        if (cliente.telefone) partes.push(`*Tel:* ${cliente.telefone}`);
        if (cliente.endereco) partes.push(`*Endereço:* ${cliente.endereco}`);
        cabecalhoCliente = partes.join('\n') + '\n\n';
    }

    const linhasTexto = itens.map(i => `• ${i.qtd}x ${i.nome} (Cód. ${i.codigo})`).join('\n');
    const mensagem = `Olá! Gostaria de solicitar um orçamento:\n\n${cabecalhoCliente}${linhasTexto}`;
    const mensagemCodificada = encodeURIComponent(mensagem);

    painel.querySelectorAll('.link-carrinho-whats').forEach(link => {
        const tel = link.getAttribute('data-telefone');
        if (tel) {
            link.setAttribute('href', 'https://wa.me' + tel + '?text=' + mensagemCodificada);
        }
    });
}

function atualizarPainelLateral() {
    const painel = document.getElementById('painelOrcamentoDireita');
    const aba = document.getElementById('btnAbrirPainelDireita');
    const container = document.getElementById('listaItensCarrinhoContainer');
    const subtitulo = document.getElementById('subtituloQtdDireita');
    const badge = document.getElementById('badgeQtdDireita');

    if (!painel || !container) return;

    const itens = obterItensOrcamento();
    const totalUnidades = itens.reduce((acc, item) => acc + item.qtd, 0);

    if (badge) badge.textContent = totalUnidades;
    if (subtitulo) {
        subtitulo.textContent = `${totalUnidades} ${totalUnidades === 1 ? 'item' : 'itens'} (${itens.length} ${itens.length === 1 ? 'produto' : 'produtos'})`;
    }

    if (itens.length === 0) {
        painel.classList.remove('aberto');
        if (aba) aba.style.display = 'none';
        container.innerHTML = '<p class="carrinho-vazio-msg">Nenhum produto adicionado.</p>';
        return;
    }

    if (!painel.classList.contains('aberto') && aba) {
        aba.style.display = 'flex';
    }

    container.innerHTML = itens.map((item, idx) => `
        <div class="linha-item-carrinho">
            <div class="dados-item-carrinho">
                <strong>${item.nome}</strong>
                <small>Cód: ${item.codigo} ${item.embalagem ? '• ' + item.embalagem : ''}</small>
            </div>
            <div class="controles-qtd-carrinho">
                <button type="button" onclick="alterarQuantidadeItem(${idx}, -1)">-</button>
                <span>${item.qtd}</span>
                <button type="button" onclick="alterarQuantidadeItem(${idx}, 1)">+</button>
            </div>
        </div>
    `).join('');

    atualizarLinksWhatsAppPainel();
}

// ================= GERAÇÃO DE PDF NATIVA NA PRÓPRIA PÁGINA (WINDOW.PRINT) =================
window.baixarPDFOrcamento = function() {
    const itens = obterItensOrcamento();
    if (itens.length === 0) {
        alert('Adicione pelo menos um produto antes de gerar o PDF.');
        return;
    }

    salvarDadosCliente();
    const cliente = obterDadosCliente();

    let areaImpressao = document.getElementById('areaImpressaoOrcamento');
    if (!areaImpressao) {
        areaImpressao = document.createElement('div');
        areaImpressao.id = 'areaImpressaoOrcamento';
        document.body.appendChild(areaImpressao);
    }

    const linhasTabela = itens.map(item => `
        <tr>
            <td style="text-align:center;"><strong>${item.qtd}</strong></td>
            <td>${item.codigo}</td>
            <td>${item.nome}${item.embalagem ? ' (' + item.embalagem + ')' : ''}</td>
        </tr>
    `).join('');

    areaImpressao.innerHTML = `
        <div class="pdf-cabecalho">
            <h2>SÃO PEDRO - MATERIAIS PARA CONSTRUÇÃO</h2>
            <p>Solicitação de Orçamento • Emitido em ${new Date().toLocaleDateString('pt-BR')}</p>
        </div>

        <div class="pdf-dados-cliente">
            <div><strong>Cliente:</strong> ${cliente.nome || 'Não informado'}</div>
            <div><strong>Telefone / WhatsApp:</strong> ${cliente.telefone || 'Não informado'}</div>
            <div><strong>Endereço:</strong> ${cliente.endereco || 'Não informado'}</div>
        </div>

        <table class="pdf-tabela-itens">
            <thead>
                <tr>
                    <th style="width: 60px; text-align:center;">QTD</th>
                    <th style="width: 100px;">CÓDIGO</th>
                    <th>DESCRIÇÃO DO PRODUTO</th>
                </tr>
            </thead>
            <tbody>
                ${linhasTabela}
            </tbody>
        </table>

        <div class="pdf-rodape-lojas">
            <strong>Nossas Lojas - São Pedro Materiais para Construção:</strong><br>
            • Loja 1 (Matriz): R. Cel. Eugênio Motta, 713 - Centro, Boituva/SP • Tel: (15) 3263-4170<br>
            • Loja 2: Av. Zélia de Lima Rosa, 1058 - Pau D'Alho, Boituva/SP • Tel: (15) 3363-4636<br>
            • Loja 3: Av. Mário Pedro Vercellino, 59 - Jd. Primavera, Boituva/SP • Tel: (15) 3363-2526<br>
            • Loja 4: Av. Paulo Antunes Moreira, 607 - Jd. Santa Cruz, Iperó/SP • Tel: (15) 3266-1054
        </div>
    `;

    const tituloOriginal = document.title;
    document.title = 'Orcamento_Sao_Pedro_Materiais';
    window.print();
    document.title = tituloOriginal;
};

// ================= CRIA O MODAL INDIVIDUAL AUTOMATICAMENTE =================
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
                <div class="item-loja">
                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                        <a href="https://wa.me" data-telefone="551532634170" class="btn-whats-loja link-dinamico-whats" style="margin-bottom: 0;" target="_blank" rel="noopener noreferrer">
                            <span>💬</span> Loja 1 (Matriz)
                        </a>
                        <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps" style="margin-top: 0;">📍 Ver no Google Maps</a>
                    </div>
                    <div class="info-endereco">
                        <span>R. Cel. Eugênio Motta, 713 - Centro, Boituva - SP, 18550-000</span>
                    </div>
                </div>

                <div class="item-loja">
                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                        <a href="https://wa.me" data-telefone="551533634636" class="btn-whats-loja link-dinamico-whats" style="margin-bottom: 0;" target="_blank" rel="noopener noreferrer">
                            <span>💬</span> Loja 2
                        </a>
                        <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps" style="margin-top: 0;">📍 Ver no Google Maps</a>
                    </div>
                    <div class="info-endereco">
                        <span>Av. Zélia de Lima Rosa, 1058 - Pau D'Alho, Boituva - SP, 18550-000</span>
                    </div>
                </div>

                <div class="item-loja">
                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                        <a href="https://wa.me" data-telefone="551533632526" class="btn-whats-loja link-dinamico-whats" style="margin-bottom: 0;" target="_blank" rel="noopener noreferrer">
                            <span>💬</span> Loja 3
                        </a>
                        <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps" style="margin-top: 0;">📍 Ver no Google Maps</a>
                    </div>
                    <div class="info-endereco">
                        <span>Av. Mário Pedro Vercellino, 59 - Jd Primavera, Boituva - SP, 18550-000</span>
                    </div>
                </div>

                <div class="item-loja">
                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                        <a href="https://wa.me" data-telefone="551532661054" class="btn-whats-loja link-dinamico-whats" style="margin-bottom: 0;" target="_blank" rel="noopener noreferrer">
                            <span>💬</span> Loja 4
                        </a>
                        <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="link-maps" style="margin-top: 0;">📍 Ver no Google Maps</a>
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

    if (textoSubtitulo) {
        textoSubtitulo.textContent = nomeProduto ? `Orçamento: ${nomeProduto}` : 'Solicitar orçamento';
    }

    const mensagem = nomeProduto 
        ? `Olá! Gostaria de solicitar um orçamento para: ${nomeProduto}`
        : 'Olá! Gostaria de solicitar um orçamento.';
    const mensagemCodificada = encodeURIComponent(mensagem);

    linksWhats.forEach((link) => {
        const telefone = link.getAttribute('data-telefone');
        if (telefone) {
            link.setAttribute('href', 'https://wa.me' + telefone + '?text=' + mensagemCodificada);
        }
    });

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
    transformarSobConsultaEmBotoes();
    criarPainelLateral();
    const modal = garantirEstruturaModal();

    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-fechar-modal') || e.target === modal) {
            e.preventDefault();
            window.fecharModal();
            return;
        }

        const botao = e.target.closest('.btn-orcamento, button, a');
        if (!botao) return;

        if (botao.textContent.trim().toLowerCase().includes('solicitar orçamento')) {
            e.preventDefault();

            const card = botao.closest('.produto-card, .card-produto') || botao.parentElement;
            const tituloProduto = card ? (card.querySelector('h3')?.textContent.trim() || '') : '';

            window.abrirModalLoja(tituloProduto, card);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.fecharModal();
            window.minimizarPainelLateral();
        }
    });
});
