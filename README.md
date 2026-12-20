# Katalog - Front-end

## Descrição

Este projeto de MVP é uma SPA criada em HTML, CSS e JavaScript dentro de busca juntar as funções de criação de wishlists, review e biblioteca de jogos em um só lugar.

Minha principal intenção com ele é também facilitar a vida dos usuários ao permitir encontrar jogos de acordo com o gênero ou plataforma que estão disponíveis, registrar jogos que já jogou e suas opiniões neles com uso de notas e criar lista de desejos ou que pretende jogar no futuro. Dentro do perfil, também possui estatíscas falando quantos jogos registrados o usuário possui e quantos desses foram zerados ou estão marcados como quero jogar (backlog).

---
## Como executar

O uso da API no repositório do back-end [https://github.com/Rodood/MVP-Backend](https://github.com/Rodood/MVP-Backend), cujo README explica como executá-la, e deve estar rodando em `http://127.0.0.1:5000/` para povoar o front.

Faça o download do projeto e abra o arquivo `index.html` no seu navegador. Caso tenha aberto o index antes de abrir a API, basta recarregar a página.

O projeto não necessita de instalação de dependências, nem servidor local para funcionar.

---
## Rotas usadas

A tabela abaixo indica quais rotas são usadas, a função que é usada delas e quando ocorre a chamada de cada função.

| Método e rota | Função | Onde é chamada |
|---|---|---|
| GET /jogos | getGamesList | Ao abrir a página, ao digitar na busca, ao trocar gênero ou plataforma e ao limpar filtros |
| GET /jogos/{id} | getGame | Ao clicar em "Registrar Jogo" no card, para preencher as plataformas do popup |
| GET /generos | getGenreList | Ao abrir a página, para montar o select |
| GET /plataformas | getPlatformList | Ao abrir a página, para montar o select |
| POST /usuarios | userSignup | Ao enviar o formulário de cadastro |
| POST /login | userLogin | Ao enviar o login e logo depois de um cadastro bem-sucedido |
| PATCH /usuarios/{id} | updateUser | Ao salvar o popup Editar perfil |
| DELETE /usuarios/{id} | deleteUser | Ao confirmar o popup Excluir conta |
| POST /registros | createRegister | Ao salvar o popup Registrar Jogo (modo criar) |
| GET /registros | getRegisters e updateProfileStats | Ao entrar ou recarregar logado, ao trocar o filtro de status e depois de criar, editar ou excluir e depois alimenta os 3 cards do perfil |
| PATCH /registros/{id} | updateRegister | Ao salvar o popup no modo editar |
| DELETE /registros/{id} | deleteRegister | Ao confirmar o popup Excluir registro |

---
## Limitações conhecidas

Notas e datas não podem ser removidas depois de salvas, necessitando ajuste na API para realizar.

A plataforma do registro não muda depois de escolhida.

No momento não é possível a troca de senha.

---
## Próximos passos

Pretendo consertar as limitações conhecidas para tornar a aplicação uma melhor experiência.

Posteriormente busco informar ao usuário conectar a sua conta as plataformas online que possui para mostrar em quais plataformas possui cada jogo, procurar os melhores preços dos jogos que desejo independente da plataforma e facilitar a criação de avaliações e comunidade para diversos títulos.