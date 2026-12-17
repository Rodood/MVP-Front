console.log("Katalog carregado");

document.querySelector("#tela-registros")

const getGamesList = async () => {
    let url = 'http://127.0.0.1:5000/jogos';
    fetch(url, {
        method: 'get',
    })
        .then((response) => response.json())
        .then((data) => {
            data.jogos.forEach(jogo => insertList(jogo.id, jogo.nome, jogo.data_lancamento))
        })
        .catch((error) => {
            console.error('Error:', error);
        })
}

getGamesList()