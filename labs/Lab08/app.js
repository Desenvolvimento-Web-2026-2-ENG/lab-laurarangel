const CHAVE_STORAGE = "lista_compras_itens";

const LIMITE = 100;

function carregarItens() {
    try {
        const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);

        if (!dadosSalvos) {
            return [];
        }

        const listaConvertida = JSON.parse(dadosSalvos);

        if (!Array.isArray(listaConvertida)) {
            return [];
        }

        return listaConvertida;

    } catch (erro) {
        console.error("Erro ao carregar itens do localStorage:", erro);
        return [];
    }
}

function salvarItens() {
    try {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));

    } catch (erro) {
        console.error("Erro ao salvar itens no localStorage:", erro);
    }
}

let itens = carregarItens();


const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");

const btnAdicionar = document.querySelector("#btn-adicionar");
const btnDesfazer = document.querySelector("#btn-desfazer");
const btnLimpar = document.querySelector("#btn-limpar");

const mensagemEl = document.querySelector("#mensagem");
const qtdItensEl = document.querySelector("#qtd-itens");
const totalEl = document.querySelector("#total");
const saldoEl = document.querySelector("#saldo");
const descontoEl = document.querySelector("#desconto");
const statusEl = document.querySelector("#status-orcamento");
const listaEl = document.querySelector("#lista");


function adicionarItem(nome, preco, quantidade) {
    itens.push({
        nome: nome,
        preco: preco,
        quantidade: quantidade
    });
}


function verificarOrcamento(total) {
    if (total > LIMITE) {
        return "Orçamento estourado!";
    } else {
        return "Dentro do orçamento";
    }
}


function atualizarTela() {
    listaEl.innerHTML = "";
    let total = 0;

    for (const item of itens) {

        const subtotal = item.preco * item.quantidade;
        total = total + subtotal;
        const li = document.createElement("li");

        li.textContent = (item.nome + " - Quantidade: " + item.quantidade + " - Subtotal: R$ " + subtotal.toFixed(2));
        listaEl.appendChild(li);
    }

    qtdItensEl.textContent = itens.length;
    totalEl.textContent = "R$ " + total.toFixed(2);
    saldoEl.textContent = "R$ " + (LIMITE - total).toFixed(2);

    statusEl.textContent = verificarOrcamento(total);

    if (total > LIMITE) {
        statusEl.classList.add("alerta");
    } else {
        statusEl.classList.remove("alerta");
    }

    if (total > 150) {
        descontoEl.textContent = "Com 10% de desconto: R$ " +
            (total * 0.90).toFixed(2);
    } else {
        descontoEl.textContent = "";
    }
}

btnAdicionar.addEventListener("click", function () {

    const nome = inputNome.value.trim();
    const preco = Number(inputPreco.value);
    const quantidade = Number(inputQuantidade.value);

    if (
        nome === "" ||
        preco <= 0 ||
        Number.isNaN(preco) ||
        quantidade <= 0 ||
        Number.isNaN(quantidade)
    ) {
        mensagemEl.textContent =
            "Informe nome válido, preço e quantidade maiores que zero.";

        return;
    }

    mensagemEl.textContent = "";

    adicionarItem(nome, preco, quantidade);

    salvarItens();

    inputNome.value = "";
    inputPreco.value = "";
    inputQuantidade.value = "1";

    inputNome.focus();

    atualizarTela();
});

btnDesfazer.addEventListener("click", function () {
    itens.pop();

    salvarItens();

    atualizarTela();
});


btnLimpar.addEventListener("click", function () {
    itens = [];

    salvarItens();

    mensagemEl.textContent = "";

    atualizarTela();
});

atualizarTela();
