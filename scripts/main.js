const api_url = 'http://127.0.0.1:5000/';

const screens = [document.querySelector("#tela-registros"), document.querySelector("#tela-perfil"), document.querySelector("#tela-catalogo")]

const searchForm = document.querySelector("#search-form");

const forms = [document.querySelector("#form-login"), document.querySelector("#form-signup")];

const loginPopup = document.querySelector("#login");
const registerPopup = document.querySelector("#registro");
const deletePopup = document.querySelector("#delete");
const editProfilePopup = document.querySelector("#profile-edit");
const deleteProfilePopup = document.querySelector("#delete-profile");

const scoreSlider = document.querySelector(".score-slider input");
const noScore = document.querySelector("#no-score")
const saveRegisterBtn = document.querySelector(".salvar-registro");
const deleteBtn = document.querySelector(".deletar");
const deleteUserBtn = document.querySelector(".confirmar-deletar-conta");
const saveUserEditBtn = document.querySelector(".salvar-profile-edit");

const statusValidos = {
    quero_jogar: "Quero Jogar", 
    jogarei_depois: "Jogarei Depois", 
    jogando: "Jogando", 
    joguei: "Joguei",
    zerei: "Zerei", 
    aposentei: "Aposentei", 
    guardei: "Guardei", 
    abandonei: "Abandonei"
};

let loggedUser = null;
try {
    loggedUser = JSON.parse(localStorage.getItem("user"));
} catch (error) {
    console.error(error);
}

let currentStatus="";

let registerBeingEdited = null;

searchForm.addEventListener("submit", (evento) => {
    evento.preventDefault();
})

document.querySelectorAll(".login-signup").forEach((botao) =>{
    botao.addEventListener("click", () => {
        loginPopup.showModal();
        document.querySelector("#form-login .form-error").textContent = "";
        document.querySelector("#form-signup .form-error").textContent = "";
        document.querySelector("#form-login").reset();
        document.querySelector("#form-signup").reset();
    })
})

document.querySelector("#fechar-login").addEventListener("click", () => {
    loginPopup.close();
})

document.querySelector("#profile-btn").addEventListener("click", () => {
    showScreen(document.querySelector("#profile-btn").dataset.tela);
})

document.querySelectorAll(".user-sections a").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
        evento.preventDefault();
        showScreen(botao.dataset.tela);
    })
})

document.querySelectorAll(".clear-filter").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
        evento.preventDefault();
        limparFiltro();
    })
})

document.querySelectorAll(".form-btn").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
        evento.preventDefault();
        document.querySelector("#form-login .form-error").textContent = "";
        document.querySelector("#form-signup .form-error").textContent = "";
        document.querySelector("#form-login").reset();
        document.querySelector("#form-signup").reset();
        showForm(botao.dataset.aba);
    })
})

document.querySelector("#form-login").addEventListener("submit", (evento) => {
        evento.preventDefault();
        document.querySelector("#form-login .form-error").textContent = "";
        const email = evento.target.querySelector("[name=email-login]").value;
        const password = evento.target.querySelector("[name=password-login]").value;
        userLogin(email, password);
})

document.querySelector("#form-signup").addEventListener("submit", (evento) => {
        evento.preventDefault();
        document.querySelector("#form-signup .form-error").textContent = "";
        const email = evento.target.querySelector("[name=email-signup]").value;
        const username = evento.target.querySelector("[name=username]").value;
        const password = evento.target.querySelector("[name=password-signup]").value;
        const birthdate = evento.target.querySelector("[name=birth-date]").value;
        userSignup(email, username, password, birthdate);
})

document.querySelector(".exit-btn").addEventListener("click", () => {
    try{
        localStorage.removeItem("user");
    }
    catch(error){
        console.error('Error', error);
    }
    defineUser(null);
})

document.querySelectorAll(".fechar-registro").forEach((botao) => {
    botao.addEventListener("click", () => {
        registerPopup.close();
    })
})

document.querySelector("#register-banner-btn").addEventListener("click", (evento) => {
    evento.preventDefault();
    showScreen("tela-catalogo");
})

document.querySelectorAll(".status").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
        evento.preventDefault();
        changeFilter(botao);
    })
})

saveRegisterBtn.addEventListener("click", (evento) => {
    evento.preventDefault();

    if (registerPopup.dataset.modo == "editar"){
        const changes = editRegister();

        if(changes === null) return;

        if (Object.keys(changes).length === 0){
            document.querySelector("#register-form .form-error").textContent = "Nenhuma alteração para salvar";
            return;
        }
        updateRegister(Number(registerPopup.dataset.id), changes);
    }
    else{
        const register = { 
            jogo_id: Number(registerPopup.dataset.id),
            plataforma_id: Number(document.querySelector("#game-platforms").value),
            status: document.querySelector("#game-status").value,
        }
    
        if (!noScore.checked)
            register.nota = Number(scoreSlider.value);
    
        if (document.querySelector("#start-date-field").value)
            register.data_inicio = document.querySelector("#start-date-field").value;
    
        if (document.querySelector("#end-date-field").value)
            register.data_fim = document.querySelector("#end-date-field").value;
    
        if (document.querySelector("#detailed-review").value)
            register.review = document.querySelector("#detailed-review").value;
    
        createRegister(register);
    }

})

scoreSlider.addEventListener("input", () => {
    document.querySelector(".score-slider span").textContent = `${scoreSlider.value}/10`;
})

noScore.addEventListener("change", () => {
    scoreSlider.disabled = noScore.checked;
})

document.querySelectorAll(".fechar-delete").forEach((botao) =>{
    botao.addEventListener("click", () =>{
        deletePopup.close();
    })
})

deleteBtn.addEventListener("click", () => {
    deleteRegister(Number(deletePopup.dataset.id));
})

document.querySelector("#edit-profile-btn").addEventListener("click", () => {
    document.querySelector("#change-email").value = loggedUser.email;
    document.querySelector("#change-username").value = loggedUser.username;
    document.querySelector("#change-birth-date").value = loggedUser.data_nascimento;
    document.querySelector("#profile-edit .form-error").textContent = "";
    editProfilePopup.showModal();
})

document.querySelector(".fechar-profile-edit").addEventListener("click", () => {
    editProfilePopup.close();
})

document.querySelector(".deletar-conta").addEventListener("click", () => {
    editProfilePopup.close();
    document.querySelector("#delete-profile .form-error").textContent = "";
    deleteProfilePopup.showModal();
})

document.querySelectorAll(".fechar-delete-profile").forEach((botao) =>{
    botao.addEventListener("click", () =>{
        deleteProfilePopup.close();
    })
})

deleteUserBtn.addEventListener("click", () => {
    deleteUser();
})

saveUserEditBtn.addEventListener("click", () => {
    document.querySelector("#profile-edit .form-error").textContent = "";

    const changes = editProfile();

    if(changes === null) return;

    if (Object.keys(changes).length === 0){
        document.querySelector("#profile-edit .form-error").textContent = "Nenhuma alteração para salvar";
        return;
    }
    updateUser(changes);
})

const editRegister = () => {
    const registroOriginalDataInicio = registerBeingEdited.data_inicio ?? "";
    const registroOriginalDataFim = registerBeingEdited.data_fim ?? "";
    const novoRegistroDataInicio = document.querySelector("#start-date-field").value;
    const novoRegistroDataFim = document.querySelector("#end-date-field").value;

    document.querySelector("#register-form .form-error").textContent = "";

    const mudancas = {};

    if (document.querySelector("#game-status").value !== registerBeingEdited.status){
        mudancas.status = document.querySelector("#game-status").value;
    }
    if(!noScore.checked && Number(scoreSlider.value) !== registerBeingEdited.nota)
        mudancas.nota = Number(scoreSlider.value);
    if(document.querySelector("#detailed-review").value !== (registerBeingEdited.review ?? ""))
        mudancas.review = document.querySelector("#detailed-review").value;

    if(novoRegistroDataInicio !== registroOriginalDataInicio) {
        if(novoRegistroDataInicio === "") {
            document.querySelector("#register-form .form-error").textContent = "Não é possível remover uma data";
            return null;
        }
        else 
            mudancas.data_inicio = novoRegistroDataInicio;
    }

    if (novoRegistroDataFim !== registroOriginalDataFim) {
        if(novoRegistroDataFim === "") {
            document.querySelector("#register-form .form-error").textContent = "Não é possível remover uma data";
            return null;
        }
        else 
            mudancas.data_fim = novoRegistroDataFim;
    }

    return mudancas;
}

const editProfile = () => {
    const originalDataNascimento = loggedUser.data_nascimento ?? "";
    const novaDataNascimento = document.querySelector("#change-birth-date").value;
    const emailNovo = document.querySelector("#change-email").value.trim();
    const usernameNovo = document.querySelector("#change-username").value.trim();

    document.querySelector("#profile-edit .form-error").textContent = "";

    const mudancas = {};

    if (emailNovo !== loggedUser.email.trim()){
        if(emailNovo === "") {
            document.querySelector("#profile-edit .form-error").textContent = "Não é um email válido";
            return null;
        }
        else 
            mudancas.email = emailNovo;
    }

    if(usernameNovo !== loggedUser.username.trim()){
        if(usernameNovo === "") {
            document.querySelector("#profile-edit .form-error").textContent = "Não é um nome válido";
            return null;
        }
        else 
            mudancas.username = usernameNovo;
    }

    if(originalDataNascimento !== novaDataNascimento) {
        if(novaDataNascimento === "") {
            document.querySelector("#profile-edit .form-error").textContent = "Não é possível remover uma data";
            return null;
        }
        else 
            mudancas.data_nascimento = novaDataNascimento;
    }

    return mudancas;
}


const showScreen = (id) => {
    toHideList();
    document.querySelectorAll(".user-sections a").forEach((btn) => {
        btn.classList.remove("active");
    })
    const tela = document.getElementById(id);
    tela.classList.remove("hidden");
    const botao = document.querySelector(`[data-tela=${id}]`);
    botao.classList.add("active");
}

const toHideList = () => {
    screens.forEach(tela => {
        tela.classList.add("hidden");
    });
}

const showForm = (id) => {
    toHideForms();
    document.querySelectorAll(".form-btn").forEach((btn) => {
        btn.classList.remove("active");
    })
    const form = document.getElementById(id);
    form.classList.remove("hidden");
    const botao = document.querySelector(`[data-aba=${id}]`);
    botao.classList.add("active");
}

const toHideForms = () => {
    forms.forEach(form => {
        form.classList.add("hidden");
    });
}

const changeFilter = (botao) => {
    activeFilter(botao);
    currentStatus = botao.dataset.status;
    getRegisters();
}

function activeFilter(botao) {
    document.querySelectorAll(".status").forEach((btn) => {
        btn.classList.remove("active");
    });
    botao.classList.add("active");
}

function formatDate(gameReleaseDate) {
    const partes = gameReleaseDate.split("-");
    const dia = partes[2];
    const mes = partes[1];
    const ano = partes[0];
    return `${dia}/${mes}/${ano}`;
}

const insertGameList = (gameId, gameName, gameReleaseDate) => {
    const molde = document.querySelector("#modelo-card");
    const copia = molde.content.cloneNode(true);
    copia.querySelector(".game-name").textContent = gameName;
    copia.querySelector(".game-name").title = gameName;

    if (gameReleaseDate)
    {
        copia.querySelector(".calendar").textContent = formatDate(gameReleaseDate);
    }
    else{
        copia.querySelector(".calendar").textContent = "—";
    }

    copia.querySelector(".gamecard").dataset.id = gameId;

    copia.querySelector(".register").addEventListener("click", () => {
        if(loggedUser === null) loginPopup.showModal();
        else{
            document.querySelector("#register-form .form-error").textContent = "";
            registerPopup.dataset.id = gameId;
            registerPopup.dataset.modo = "criar";
            resetRegisterForm();
            registerPopup.showModal();
            getGame(gameId);
            document.querySelector("#game-title").textContent = gameName;
            document.querySelector("#game-platforms").disabled = false;
            document.querySelector("#registro h2").textContent = "Criar Registro";
        }
    });

    document.querySelector(".games").appendChild(copia);
}

const resetRegisterForm = () =>{
    document.querySelector("#register-form .form-error").textContent = "";
    document.querySelector("#register-form").reset();
    scoreSlider.disabled = true;
    scoreSlider.value = 0;
    noScore.checked = true;
    noScore.disabled = false
    document.querySelector(".score-slider span").textContent = `${scoreSlider.value}/10`
}

const insertRegister = (register) => {
    const molde = document.querySelector("#modelo-registro");
    const copia = molde.content.cloneNode(true);
    
    copia.querySelector("h2").textContent = register.jogo.nome;
    copia.querySelector(".platform-tags .tag").textContent = register.plataforma.nome;
    copia.querySelector(".status-tag .tag").textContent = statusValidos[register.status] ?? register.status;

    if(register.nota !== null)
        copia.querySelector(".score span").textContent = register.nota;
    else
        copia.querySelector(".score").classList.add("hidden");

    if(register.review)
        copia.querySelector(".review-template").textContent = register.review;
    else
        copia.querySelector(".review-template").classList.add("hidden");

    if(register.data_inicio)
        copia.querySelector(".start-value").textContent = formatDate(register.data_inicio);
    else
        copia.querySelector(".start-value").textContent = "—";

    if(register.data_fim)
        copia.querySelector(".end-value").textContent = formatDate(register.data_fim);
    else
        copia.querySelector(".end-value").textContent = "—";

    copia.querySelector(".review").dataset.id = register.id;

    copia.querySelector(".delete-btn").addEventListener("click", () =>{
        deletePopup.dataset.id = register.id;
        document.querySelector("#delete .form-error").textContent = "";
        deletePopup.showModal();
    })

    copia.querySelector(".edit-btn").addEventListener("click", () =>{
        fillRegisterForm(register);

        registerPopup.showModal();
    })

    document.querySelector(".articles").appendChild(copia);
}

function fillRegisterForm(register) {
    registerBeingEdited = register;
    registerPopup.dataset.id = register.id;
    registerPopup.dataset.modo = "editar";

    document.querySelector("#registro h2").textContent = "Editar Registro";
    document.querySelector("#game-title").textContent = register.jogo.nome;

    document.querySelector("#game-platforms").textContent = "";

    const opcao = document.createElement("option");
    opcao.textContent = register.plataforma.nome;
    opcao.value = register.plataforma.id;
    document.querySelector("#game-platforms").appendChild(opcao);

    document.querySelector("#game-platforms").disabled = true;

    document.querySelector("#register-form .form-error").textContent = "";

    document.querySelector("#game-status").value = register.status;

    document.querySelector("#start-date-field").value = register.data_inicio;
    document.querySelector("#end-date-field").value = register.data_fim;

    document.querySelector("#detailed-review").value = register.review;
    
    document.querySelector(".score-slider span").textContent = `${register.nota ?? 0}/10`;
    scoreSlider.value = register.nota ?? 0;

    if (register.nota !== null) {
        scoreSlider.disabled = false;
        noScore.checked = false;
        noScore.disabled = true;
    }
    else {
        scoreSlider.disabled = true;
        noScore.checked = true;
        noScore.disabled = false;
    }
}

const insertGenreList = (genreId, genreName) => {
    const opcao = document.createElement("option");
    opcao.textContent = genreName;
    opcao.value = genreName;
    opcao.dataset.id = genreId;

    document.querySelector("#genre").appendChild(opcao);
}

const getGenreList = async () => {
    const url = api_url + 'generos'
    fetch(url, {
        method: 'get',
    })
        .then((response) => response.json())
        .then((data) => {
            data.generos.forEach(genre => insertGenreList(genre.id, genre.nome))
        })
        .catch((error) => {
            console.error('Error:', error);
        })
}

const insertPlatformListByName = (platformId, platformName) => {
    const opcao = document.createElement("option");
    opcao.textContent = platformName;
    opcao.value = platformName;
    opcao.dataset.id = platformId;

    document.querySelector("#platform").appendChild(opcao);
}

const insertPlatformListById = (platforms) => {
    platforms.forEach(platform => {
        const opcao = document.createElement("option");
        opcao.textContent = platform.nome;
        opcao.value = platform.id;
        document.querySelector("#game-platforms").appendChild(opcao);
    })
}

const getPlatformList = async () => {
    const url = api_url + 'plataformas'
    fetch(url, {
        method: 'get',
    })
        .then((response) => response.json())
        .then((data) => {
            data.plataformas.forEach(platform => insertPlatformListByName(platform.id, platform.nome))
        })
        .catch((error) => {
            console.error('Error:', error);
        })
}

const getGamesList = async () => {
    const texto = document.querySelector("#search").value;
    const platform = document.querySelector("#platform").value;
    const genre = document.querySelector("#genre").value;

    const params = new URLSearchParams();
    if (texto) params.append("nome", texto.trim());
    if (genre) params.append("genero", genre);
    if (platform) params.append("plataforma", platform);

    const url = `${api_url}jogos?${params}`;

    fetch(url, {
        method: 'get',
    })
        .then((response) => response.json())
        .then((data) => {
            document.querySelector(".games").textContent = "";
            data.jogos.forEach(jogo => insertGameList(jogo.id, jogo.nome, jogo.data_lancamento))

            const total = data.jogos.length;
            const text = total === 1 ? "1 jogo" : `${total} jogos`;
            document.querySelector("#results-count").textContent = text;

            const noGames = document.querySelector("#empty-games");
            if (total === 0) {
                noGames.classList.remove("hidden");
            }
            else{
                noGames.classList.add("hidden");
            }
        })
        .catch((error) => {
            console.error('Error:', error);
        })
}

const getGame = async (id) => {
    const url = `${api_url}jogos/${id}`;
    document.querySelector("#game-platforms").textContent = "";

    const opcao = document.createElement("option");
    opcao.textContent = "Carregando...";
    opcao.value = "";
    document.querySelector("#game-platforms").appendChild(opcao);

    fetch(url, {
        method: 'get',
    })
    .then((response) => {
        return response.json().then((data) => {
            if (response.ok) {
                if(id === Number(registerPopup.dataset.id)){
                    document.querySelector("#game-platforms").textContent = "";
                    insertPlatformListById(data.plataformas);
                }
            }
            else {
                document.querySelector("#game-platforms").textContent = "";
                if (response.status === 422){
                    document.querySelector("#register-form .form-error").textContent = "Verifique os dados informados";
                }
                else
                    document.querySelector("#register-form .form-error").textContent = data.message;
            }
        })
    })
    .catch((error) => {
        document.querySelector("#game-platforms").textContent = "";
        console.error(error);
        document.querySelector("#register-form .form-error").textContent = "Não foi possível carregar as plataformas";
    })
}

document.querySelector("#search").addEventListener("input", getGamesList);

document.querySelectorAll("#platform, #genre").forEach((campo) => {
    campo.addEventListener("change", getGamesList);
})

const limparFiltro = () => {
    document.querySelector("#search").value = "";
    document.querySelector("#platform").value = "";
    document.querySelector("#genre").value = "";
    getGamesList();
}

const userLogin = async (email, password) => {
    const url = api_url + 'login'
    fetch(url, {
        method: 'post',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: email,
            senha: password,
        })
    })
     .then((response) => {
        return response.json().then((data) => {
            if (response.ok) {
                try {
                    localStorage.setItem("user", JSON.stringify(data));    
                } catch (error) {
                    console.error(error);
                }

                defineUser(data);
                
                document.querySelector("#form-login .form-error").textContent = "";
                
                loginPopup.close();
            }
            else {
                if (response.status === 422){
                    document.querySelector("#form-login .form-error").textContent = "Verifique os dados informados";
                }
                else
                    document.querySelector("#form-login .form-error").textContent = data.message;
            }
        });
     })
     .catch((error) => {
        console.error('Error:', error);
     })
}

const userSignup = async (email, username, password, birthdate) => {
    const url = api_url + 'usuarios'
    fetch(url, {
        method: 'post',
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify({
            email: email,
            username: username,
            senha: password,
            data_nascimento: birthdate
        })
    })
     .then((response) => {
        return response.json().then((data) => {
            if (response.ok) {
                document.querySelector("#form-signup .form-error").textContent = "";
                userLogin(email, password);
            }
            else {
                if (response.status === 422){
                    document.querySelector("#form-signup .form-error").textContent = "Verifique os dados informados";
                }
                else
                    document.querySelector("#form-signup .form-error").textContent = data.message;
            }
        });
    })
     .catch((error) => {
        console.error('Error:', error);
     })
}

const updateUser = (changes) => {
    const url = `${api_url}usuarios/${loggedUser.id}?usuario_id=${loggedUser.id}`;

    saveUserEditBtn.disabled = true;
    fetch(url, {
        method: 'PATCH',
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify(changes)
    })
    .then((response) => {
        return response.json().then((data) => {
            if(response.ok) {
                loggedUser = data;
                
                try{
                    localStorage.setItem("user", JSON.stringify(data));
                }
                catch(error){
                    console.error('Error', error);
                }
                
                defineUser(loggedUser);

                editProfilePopup.close();
            }
            else {
                if (response.status === 422){
                    document.querySelector("#profile-edit .form-error").textContent = "Verifique os dados informados";
                }
                else{
                    document.querySelector("#profile-edit .form-error").textContent = data.message;
                }    
            }
        })
    })
    .catch((error) => {
        console.error('Error', error);
        document.querySelector("#profile-edit .form-error").textContent = "Não foi possível salvar as mudanças";
    })
    .finally(() => {
        saveUserEditBtn.disabled = false;
    })
}

const deleteUser = async() => {
    const params = new URLSearchParams();
    params.append("usuario_id", loggedUser.id)

    const url = `${api_url}usuarios/${loggedUser.id}?${params}`;
    deleteUserBtn.disabled = true;
    fetch(url, {
        method: 'delete',
    })
    .then((response) => {
        return response.json().then((data) => {
            if (response.ok){
                try{
                    localStorage.removeItem("user");
                }
                catch(error) {
                    console.error('Error:', error);
                }

                defineUser(null);
                deleteProfilePopup.close();
            }
            else {
                if (response.status === 422){
                    document.querySelector("#delete-profile .form-error").textContent = "Verifique os dados informados";
                }
                else{
                    document.querySelector("#delete-profile .form-error").textContent = data.message;
                }   
            }
        })
    })
    .catch ((error) => {
        console.error('Error:', error);
        document.querySelector("#delete-profile .form-error").textContent = "Não foi possível excluir o usuário.";
    })
    .finally(() => {
        deleteUserBtn.disabled = false;
    })
}

const createRegister = async (register) => {
    const url = `${api_url}registros?usuario_id=${loggedUser.id}`
    saveRegisterBtn.disabled = true;
    fetch(url,{
        method: 'post',
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify(register)
    })
    .then((response) => {
        return response.json().then((data) => {
            if (response.ok) {
                document.querySelector("#register-form .form-error").textContent = "";
                registerPopup.close();
                document.querySelector("#register-form").reset();
                scoreSlider.disabled = true;
                document.querySelector(".score-slider span").textContent = `${scoreSlider.value}/10`
                getRegisters();
                updateProfileStats();
            }
            else {
                if (response.status === 422){
                    document.querySelector("#register-form .form-error").textContent = "Verifique os dados informados";
                }
                else
                    document.querySelector("#register-form .form-error").textContent = data.message;
            }
        });
    })
    .catch((error) => {
        console.error('Error:', error);
        document.querySelector("#register-form .form-error").textContent = "Não foi possível criar o registro."
    })
    .finally(() => {
        saveRegisterBtn.disabled = false;
    });
}

const getRegisters = async () => {
    const params = new URLSearchParams();
    params.append("usuario_id", loggedUser.id)
    if (currentStatus) params.append("status", currentStatus);

    const url = `${api_url}registros?${params}`;
    fetch(url, {
        method: 'get',
    })
    .then((response) => {
        return response.json().then((data) => {
            document.querySelector(".articles").textContent = "";

            if(response.ok){
                data.registros.forEach(registro => insertRegister(registro))
                
                const total = data.registros.length
                const text = total === 1 ? "1 registro" : `${total} registros`;
                document.querySelector(".found p").textContent = text;

                if (total === 0){
                    document.querySelector("#empty-articles").classList.remove("hidden");
                    document.querySelector("#empty-articles .login-signup").classList.add("hidden");

                    if(currentStatus){
                        document.querySelector("#empty-articles p").textContent = "Você ainda não tem registros com esse status";
                    }
                    else
                        document.querySelector("#empty-articles p").textContent = "Você ainda não tem registros";
                }
                else {
                    document.querySelector("#empty-articles").classList.add("hidden");
                    document.querySelector("#empty-articles .login-signup").classList.add("hidden");
                    document.querySelector("#empty-articles p").textContent = "";
                }
            }
            else {
                if (response.status === 422){
                    document.querySelector("#empty-articles").classList.remove("hidden");
                    document.querySelector("#empty-articles p").textContent = "Verifique os dados informados";
                }
                else{
                    document.querySelector("#empty-articles").classList.remove("hidden");
                    document.querySelector("#empty-articles p").textContent = data.message;
                }    
            }
        })
    })
    .catch((error) => {
        console.error('Error:', error);
    })
}

const deleteRegister = async(id) => {
    const params = new URLSearchParams();
    params.append("usuario_id", loggedUser.id)

    const url = `${api_url}registros/${id}?${params}`;
    deleteBtn.disabled = true;
    fetch(url, {
        method: 'delete',
    })
    .then((response) => {
        return response.json().then((data) => {
            if (response.ok){
                getRegisters();
                updateProfileStats();
                deletePopup.close();
            }
            else {
                if (response.status === 422){
                    document.querySelector("#delete .form-error").textContent = "Verifique os dados informados";
                }
                else{
                    document.querySelector("#delete .form-error").textContent = data.message;
                }   
            }
        })
    })
    .catch ((error) => {
        console.error('Error:', error);
        document.querySelector("#delete .form-error").textContent = "Não foi possível excluir o registro.";
    })
    .finally(() => {
        deleteBtn.disabled = false;
    })
}

const updateRegister = async(id, changes) => {
    const params = new URLSearchParams();
    params.append("usuario_id", loggedUser.id)

    const url = `${api_url}registros/${id}?${params}`;
    saveRegisterBtn.disabled = true;
    fetch(url, {
        method: 'PATCH',
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify(changes)
    })
    .then((response) => {
        return response.json().then((data) => {
            if(response.ok) {
                registerPopup.close();
                getRegisters();
                updateProfileStats();
            }
            else {
                if (response.status === 422){
                    document.querySelector("#register-form .form-error").textContent = "Verifique os dados informados";
                }
                else{
                    document.querySelector("#register-form .form-error").textContent = data.message;
                }    
            }
        })
    })
    .catch((error) => {
        console.error('Error:', error);
        document.querySelector("#register-form .form-error").textContent = "Não foi possível salvar o registro.";
    })
    .finally(() => {
        saveRegisterBtn.disabled = false;
    })
}

const updateProfileStats = () => {
    const url = `${api_url}registros?usuario_id=${loggedUser.id}`;
     fetch(url, {
        method: 'get',
    })
    .then((response) => {
        return response.json().then((data) => {
            if(response.ok){
                const total = data.registros.length
                const totalBeaten = data.registros.filter((registro) => registro.status === "zerei").length;
                const totalBacklog = data.registros.filter((registro) => registro.status === "quero_jogar").length;
                const totalText = total === 1 ? "Registro" : "Registros";
                const beatenText = totalBeaten === 1 ? "Jogo zerado" : "Jogos zerados";

                document.querySelector("#stat-total .number").textContent = total;
                document.querySelector("#stat-total .data-number").textContent = totalText;
                document.querySelector("#stat-finished .number").textContent = totalBeaten;
                document.querySelector("#stat-finished .data-number").textContent = beatenText;
                document.querySelector("#stat-backlog .number").textContent = totalBacklog;
            }
            else {
                document.querySelector("#stat-total .number").textContent = "—"; 
                document.querySelector("#stat-finished .number").textContent = "—"; 
                document.querySelector("#stat-backlog .number").textContent = "—"; 
            }
        })
    })
    .catch((error) => {
        console.error('Error:', error);
    })
}

const defineUser = (user) => {
    const login = document.querySelector(".login")
    const username = document.querySelectorAll(".username")
    const email = document.querySelector(".user-email")
    const notLogin = document.querySelector("#empty-profile");
    const loginBtn = document.querySelector(".login-signup");
    const profileBtn = document.querySelector(".user");
    
    loggedUser = user;

    if (loggedUser === null) {
        login.classList.add("hidden");
        profileBtn.classList.add("hidden");
        notLogin.classList.remove("hidden");
        loginBtn.classList.remove("hidden");
        email.textContent = "";
        username.forEach((name) => {
            name.textContent = "";
        })
        document.querySelector(".articles").textContent = "";
        document.querySelector(".found p").textContent = "0 registros";
        
        document.querySelector("#empty-articles").classList.remove("hidden");
        document.querySelector("#empty-articles .login-signup").classList.remove("hidden");
        document.querySelector("#empty-articles p").textContent = "Entre para ver seus registros";
        currentStatus = "";
        activeFilter(document.querySelector("#status-all"));

        document.querySelector("#stat-total .number").textContent = "0"; 
        document.querySelector("#stat-finished .number").textContent = "0"; 
        document.querySelector("#stat-backlog .number").textContent = "0"; 
    }
    else {
        login.classList.remove("hidden");
        profileBtn.classList.remove("hidden");
        notLogin.classList.add("hidden");
        loginBtn.classList.add("hidden");
        email.textContent = loggedUser.email;
        username.forEach((name) => {
            name.textContent = loggedUser.username;
        })
        getRegisters();
        updateProfileStats();
    }
}

getGamesList()
getGenreList()
getPlatformList()
defineUser(loggedUser)

