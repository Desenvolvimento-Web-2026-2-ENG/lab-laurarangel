import { ItemCompra, ControleOrcamento } from "./models.js";
import { ComprasApi } from "./api.js";

const api = new ComprasApi();
const orcamento = new ControleOrcamento(100);

let itens = [];

const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const inputCategoria = document.querySelector("#categoria");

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


function atualizarTela() {
    listaEl.textContent = "";

    for (const item of itens) {
        const li = document.createElement("li");

        li.textContent = item.formatarTexto();

        listaEl.appendChild(li);
    }

    const resumo = orcamento.calcularResumo(itens);

    qtdItensEl.textContent = resumo.quantidadeItens;
    totalEl.textContent = `R$ ${resumo.total.toFixed(2)}`;
    saldoEl.textContent = `R$ ${resumo.saldo.toFixed(2)}`;

    statusEl.textContent = resumo.estourado
        ? "Orçamento estourado!"
        : "Dentro do orçamento";

    statusEl.classList.toggle("alerta", resumo.estourado);

    if (resumo.valorComDesconto !== null) {
        descontoEl.textContent = `Com 10% de desconto: R$ ${resumo.valorComDesconto.toFixed(2)}`;
    } else {
        descontoEl.textContent = "";
    }
}

async function carregarLista() {
    mensagemEl.textContent = "Carregando lista...";

    try {
        const dados = await api.listar();

        itens = dados.map(dado => new ItemCompra(dado));

        atualizarTela();

        if (itens.length === 0) {
            mensagemEl.textContent = "Nenhum item na lista.";
        } 
        else {
            mensagemEl.textContent = "Lista carregada com sucesso.";
        }

    } 
    catch (erro) {
        mensagemEl.textContent = erro.message;

    } 
    finally {
        atualizarTela();
    }
}

btnAdicionar.addEventListener("click", async function () {

    const nome = inputNome.value.trim();
    const preco = Number(inputPreco.value);
    const quantidade = Number(inputQuantidade.value);
    const categoriaValor = inputCategoria.value.trim();

    if (nome === "" || inputPreco.value.trim() === "" || preco <= 0 || Number.isNaN(preco) || nputQuantidade.value.trim() === "" || quantidade < 1 || Number.isNaN(quantidade)) 
    {
        mensagemEl.textContent = "Informe nome válido, preço e quantidade maiores que zero.";

        return;
    }

    const payload = {
        nome,
        preco,
        quantidade,
        detalhes: categoriaValor
            ? { categoria: categoriaValor }
            : null
    };

    mensagemEl.textContent = "Salvando item...";
    btnAdicionar.disabled = true;

    try {
        const itemCriado = await api.criar(payload);

        itens = [...itens, new ItemCompra(itemCriado)];

        atualizarTela();

        inputNome.value = "";
        inputPreco.value = "";
        inputQuantidade.value = "1";
        inputCategoria.value = "";

        mensagemEl.textContent = "Item cadastrado com sucesso!";

        inputNome.focus();

    } catch (erro) {
        mensagemEl.textContent = erro.message;

    } finally {
        btnAdicionar.disabled = false;
    }
});

btnDesfazer.addEventListener("click", function () {

    itens = itens.slice(0, -1);

    atualizarTela();

    mensagemEl.textContent = itens.length === 0
        ? "Nenhum item na lista."
        : "Último item removido.";
});


btnLimpar.addEventListener("click", function () {

    itens = [];

    mensagemEl.textContent = "Nenhum item na lista.";

    atualizarTela();
});

carregarLista();
