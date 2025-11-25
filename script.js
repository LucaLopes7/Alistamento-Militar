// Lógica do Simulador de Alistamento:script.js

/**
 * Objeto para armazenar os dados do usuário.
 */
let userData = {
    nome: '',
    dataNascimento: '',
    cidadeEstado: '',
    idade: 0,
    sexo: '', // Masculino, Feminino, Saude
    adicional: ''
};

/**
 * Condições médicas que resultam em inaptidão (para simulação).
 */
const CONDICOES_INAPTIDAO = [
    'cardiopatia', 'visual', 'mental', 'cancer', 'imunodeficiencia', 'motora', 'auditiva'
];

/**
 * Exibe a view desejada e oculta as demais.
 * @param {string} viewId O ID da seção a ser exibida (e.g., 'home', 'form-masculino').
 */
function showView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.add('hidden');
    });
    document.getElementById(viewId + '-view').classList.remove('hidden');
    // Garante que o usuário esteja no topo da nova view
    window.scrollTo(0, 0);
}

/**
 * Calcula a idade de uma pessoa a partir da data de nascimento.
 * @param {string} dataNascimentoString Data de nascimento no formato YYYY-MM-DD.
 * @returns {number} A idade em anos.
 */
function calcularIdade(dataNascimentoString) {
    const hoje = new Date();
    const dataNascimento = new Date(dataNascimentoString + 'T00:00:00'); // Adiciona T00:00:00 para evitar problemas de fuso horário
    if (isNaN(dataNascimento)) return 0;

    let idade = hoje.getFullYear() - dataNascimento.getFullYear();
    const mes = hoje.getMonth() - dataNascimento.getMonth();

    // Se ainda não fez aniversário neste ano
    if (mes < 0 || (mes === 0 && hoje.getDate() < dataNascimento.getDate())) {
        idade--;
    }

    return idade;
}

/**
 * Exibe o modal de mensagem.
 * @param {string} title Título da mensagem.
 * @param {string} text Conteúdo da mensagem.
 * @param {string} color Cor do título (tailwind class, e.g., 'text-red-600').
 */
function showModal(title, text, color = 'text-red-600') {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-title').className = `text-xl font-bold mb-3 ${color}`;
    document.getElementById('modal-text').textContent = text;
    document.getElementById('modal-message').classList.remove('hidden');
    document.getElementById('modal-message').classList.add('flex');
}

/**
 * Oculta o modal de mensagem.
 */
function hideModal() {
    document.getElementById('modal-message').classList.add('hidden');
    document.getElementById('modal-message').classList.remove('flex');
}

/**
 * Lida com o envio de qualquer formulário e chama a lógica de verificação.
 * @param {Event} event O evento de submissão do formulário.
 * @param {string} tipo 'Masculino', 'Feminino' ou 'Saude'.
 */
function handleFormSubmit(event, tipo) {
    event.preventDefault();

    let dataNascimentoInput, cidadeInput, nomeInput, adicionalInput, problemaSaudeInput;

    if (tipo === 'Masculino') {
        dataNascimentoInput = document.getElementById('data-nascimento-masculino').value;
        cidadeInput = document.getElementById('cidade-masculino').value;
        nomeInput = document.getElementById('nome-masculino').value;
        adicionalInput = document.getElementById('adicional-masculino').value;
        
        // Popula userData
        userData.nome = nomeInput;
        userData.dataNascimento = dataNascimentoInput;
        userData.cidadeEstado = cidadeInput;
        userData.sexo = tipo;
        userData.adicional = adicionalInput;
        userData.idade = calcularIdade(dataNascimentoInput);
        
        if (userData.idade === 0 && dataNascimentoInput) {
            showModal('Data Inválida', 'A data de nascimento inserida é inválida ou impossível. Por favor, verifique.', 'text-red-600');
            return;
        }

        verificarElegibilidade(tipo, userData.idade);

    } else if (tipo === 'Feminino') {
        dataNascimentoInput = document.getElementById('data-nascimento-feminino').value;
        cidadeInput = document.getElementById('cidade-feminino').value;
        nomeInput = document.getElementById('nome-feminino').value;
        adicionalInput = document.getElementById('adicional-feminino').value;

        // Popula userData
        userData.nome = nomeInput;
        userData.dataNascimento = dataNascimentoInput;
        userData.cidadeEstado = cidadeInput;
        userData.sexo = tipo;
        userData.adicional = adicionalInput;
        userData.idade = calcularIdade(dataNascimentoInput);

        if (userData.idade === 0 && dataNascimentoInput) {
            showModal('Data Inválida', 'A data de nascimento inserida é inválida ou impossível. Por favor, verifique.', 'text-red-600');
            return;
        }

        verificarElegibilidade(tipo, userData.idade);

    } else if (tipo === 'Saude') {
        problemaSaudeInput = document.getElementById('problema-saude').value;
        
        // Popula userData (limpando outros campos)
        userData.nome = 'Não Informado';
        userData.dataNascimento = '';
        userData.cidadeEstado = '';
        userData.sexo = tipo;
        userData.adicional = `Problema Selecionado: ${problemaSaudeInput}`;
        userData.idade = 0; // Idade não é o foco aqui

        verificarElegibilidade(tipo, 0, problemaSaudeInput);
    }
}

/**
 * Executa a lógica de elegibilidade e exibe o resultado.
 * @param {string} tipo 'Masculino', 'Feminino' ou 'Saude'.
 * @param {number} idade Idade calculada.
 * @param {string} [problema] Problema de saúde selecionado, se aplicável.
 */
function verificarElegibilidade(tipo, idade, problema = 'nenhum') {
    let resultadoHTML = '';
    let resultadoTitulo = '';
    let resultadoColor = 'bg-green-100 border-green-500 text-green-700';

    // --- Lógica de Problema de Saúde ---
    if (tipo === 'Saude') {
        if (CONDICOES_INAPTIDAO.includes(problema)) {
            resultadoTitulo = 'Inaptidão por Condição de Saúde';
            resultadoColor = 'bg-red-100 border-red-500 text-red-700';
            resultadoHTML = `
                <p class="font-semibold mb-3">Caro(a) Cidadão(ã),</p>
                <p>O problema de saúde selecionado (${document.getElementById('problema-saude').options[document.getElementById('problema-saude').selectedIndex].text}) é uma condição que, em caráter eliminatório, o torna <strong class="text-red-700">INAPTO</strong> para o Serviço Militar inicial. </p>
                <p class="mt-4">Você deverá comparecer à Junta de Serviço Militar (JSM) mais próxima para a inspeção de saúde e solicitação do Certificado de Dispensa de Incorporação (CDI), apresentando laudos médicos e exames comprobatórios.</p>
            `;
        } else if (problema === 'nenhum') {
            resultadoTitulo = 'Consulta de Saúde Geral';
            resultadoColor = 'bg-blue-100 border-blue-500 text-blue-700';
            resultadoHTML = `
                <p class="font-semibold mb-3">Consulta Registrada.</p>
                <p>A condição de "Nenhum" não causa inaptidão automática. Prossiga com o alistamento (Masculino obrigatório, Feminino voluntário) nos prazos regulares. A aptidão final será determinada pela inspeção de saúde oficial.</p>
            `;
        } else {
            // Deveria ser uma das opções, mas como fallback:
            resultadoTitulo = 'Necessária Avaliação Médica';
            resultadoColor = 'bg-yellow-100 border-yellow-500 text-yellow-700';
            resultadoHTML = `
                <p>A condição selecionada exige avaliação detalhada. Compareça à Junta de Serviço Militar para inspeção de saúde.</p>
            `;
        }
    }
    
    // --- Lógica de Idade e Sexo (Alistamento) ---
    else {
        const anoAtual = new Date().getFullYear();
        
        // Idade mínima para alistamento obrigatório (Masculino) ou voluntário (Feminino)
        const idadeMinima = 18;
        
        if (idade < idadeMinima) {
            // Caso o indivíduo seja muito jovem
            resultadoTitulo = 'Aguarde a Idade Obrigatória';
            resultadoColor = 'bg-yellow-100 border-yellow-600 text-yellow-800';
            
            const anoAlistamento = anoAtual + (idadeMinima - idade);
            
            resultadoHTML = `
                <p class="font-semibold mb-3">Prezado(a) ${userData.nome},</p>
                <p>Sua idade atual é de <strong class="text-xl">${idade} anos</strong>. Você ainda não atingiu a idade mínima obrigatória de <strong class="text-xl">${idadeMinima} anos</strong> para o alistamento inicial.</p>
                <p class="mt-4">Você poderá se alistar no ano de <strong class="text-xl text-yellow-800">${anoAlistamento}</strong>.</p>
                <p class="mt-4 text-sm text-gray-500">Mantenha-se informado sobre os prazos oficiais.</p>
            `;
        } 
        else if (idade >= idadeMinima) {
            // Caso o indivíduo esteja na idade de alistamento
            resultadoTitulo = 'Encaminhamento para Seleção Geral';
            resultadoColor = 'bg-green-100 border-green-700 text-green-800';

            let mensagemAlistamento;
            let notaAdicional = '';

            if (tipo === 'Masculino') {
                mensagemAlistamento = `Como cidadão brasileiro do sexo masculino e com <strong class="text-xl">${idade} anos</strong>, seu alistamento é <strong class="text-green-800">OBRIGATÓRIO</strong>.`;
            } else { // Feminino
                mensagemAlistamento = `Como cidadã brasileira, seu alistamento é <strong class="text-blue-800">VOLUNTÁRIO</strong> e você tem <strong class="text-xl">${idade} anos</strong>.`;
                notaAdicional = '<p class="mt-2 text-sm text-blue-800 font-medium">O ingresso feminino se dá via Concurso Público de Carreira (nível médio/superior), e não pelo alistamento militar inicial obrigatório.</p>';
            }
            
            resultadoHTML = `
                <p class="font-semibold mb-3">Parabéns, ${userData.nome}!</p>
                <p>${mensagemAlistamento} Você está apto(a) a prosseguir para a próxima etapa.</p>
                ${notaAdicional}
                <p class="mt-4">O próximo passo é comparecer à Junta de Serviço Militar (JSM) da sua região (${userData.cidadeEstado}) para a Seleção Geral, onde será avaliado(a) física e psicologicamente.</p>
                <p class="mt-4 font-bold text-lg">Sugestão de Base Militar Próxima (Simulação):</p>
                <p>Procure pelo quartel ou base militar mais próxima em sua cidade/estado. Por exemplo, se em ${userData.cidadeEstado}, procure pelo <a href="https://www.google.com/search?q=Quartel+militar+em+${userData.cidadeEstado.replace(/ /g, '+')}" target="_blank" class="text-indigo-600 hover:underline">Comando da Região Militar</a> ou o <a href="https://www.google.com/search?q=Junta+de+Servi%C3%A7o+Militar+em+${userData.cidadeEstado.replace(/ /g, '+')}" target="_blank" class="text-indigo-600 hover:underline">local da JSM</a> mais próximo.</p>
            `;
        }
    }

    // Injeta o resultado na view
    document.getElementById('resultado-titulo').textContent = resultadoTitulo;
    document.getElementById('resultado-content').className = `text-lg p-6 rounded-xl border-l-4 ${resultadoColor} mb-6`;
    document.getElementById('resultado-content').innerHTML = resultadoHTML;

    // Injeta os dados fornecidos
    document.getElementById('dados-fornecidos').innerHTML = `
        <p><strong>Nome:</strong> ${userData.nome}</p>
        ${userData.dataNascimento ? `<p><strong>Data de Nascimento:</strong> ${new Date(userData.dataNascimento + 'T00:00:00').toLocaleDateString('pt-BR')}</p>` : ''}
        ${userData.idade > 0 ? `<p><strong>Idade Calculada:</strong> ${userData.idade} anos</p>` : ''}
        ${userData.cidadeEstado ? `<p><strong>Local de Residência:</strong> ${userData.cidadeEstado}</p>` : ''}
        <p><strong>Tipo de Alistamento:</strong> ${userData.sexo}</p>
        ${userData.adicional && userData.sexo !== 'Saude' ? `<p><strong>Informações Adicionais:</strong> ${userData.adicional || 'Nenhuma'}</p>` : ''}
    `;

    showView('resultado');
}

// Garante que a view inicial seja a home ao carregar
document.addEventListener('DOMContentLoaded', () => {
    // Isso garante que showView esteja acessível após o carregamento completo do DOM
    showView('home');
});