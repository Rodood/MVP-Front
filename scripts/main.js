const api_url = 'http://127.0.0.1:5000/';

const screens = [document.querySelector("#tela-registros"), document.querySelector("#tela-perfil"), document.querySelector("#tela-catalogo")]

const searchForm = document.querySelector("#search-form");

const forms = [document.querySelector("#form-login"), document.querySelector("#form-signup")];

const loginPopup = document.querySelector("#login");
const registerPopup = document.querySelector("#registro");

let loggedUser = null;
try {
    loggedUser = JSON.parse(localStorage.getItem("user"));
} catch (error) {
    console.error(error);
}

searchForm.addEventListener("submit", (evento) => {
    evento.preventDefault();
})

document.querySelectorAll(".login-signup").forEach((botao) =>{
    botao.addEventListener("click", () => {
        loginPopup.showModal();
        document.querySelector("#form-login .form-error").textContent = "";
        document.querySelector("#form-signup .form-error").textContent = "";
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
        showForm(botao.dataset.aba);
    })
})

document.querySelector("#form-login").addEventListener("submit", (evento) => {
        evento.preventDefault();
        const email = evento.target.querySelector("[name=email-login]").value;
        const password = evento.target.querySelector("[name=password-login]").value;
        userLogin(email, password);
})

document.querySelector("#form-signup").addEventListener("submit", (evento) => {
        evento.preventDefault();
        const email = evento.target.querySelector("[name=email-signup]").value;
        const username = evento.target.querySelector("[name=username]").value;
        const password = evento.target.querySelector("[name=password-signup]").value;
        const birthdate = evento.target.querySelector("[name=birth-date]").value;
        userSignup(email, username, password, birthdate);
})

document.querySelector(".exit-btn").addEventListener("click", () => {
    localStorage.removeItem("user");
    defineUser(null);
})

document.querySelectorAll(".fechar-registro").forEach((botao) => {
    botao.addEventListener("click", () => {
        registerPopup.close();
    })
})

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

const insertGameList = (gameId, gameName, gameReleaseDate) => {
    const molde = document.querySelector("#modelo-card");
    const copia = molde.content.cloneNode(true);
    copia.querySelector(".game-name").textContent = gameName;
    copia.querySelector(".game-name").title = gameName;

    if (gameReleaseDate)
    {
        const partes = gameReleaseDate.split("-");
        const dia = partes[2];
        const mes = partes[1];
        const ano = partes[0];
        copia.querySelector(".calendar").textContent = `${dia}/${mes}/${ano}`;
    }
    else{
        copia.querySelector(".calendar").textContent = "—";
    }

    copia.querySelector(".gamecard").dataset.id = gameId;

    copia.querySelector(".register").addEventListener("click", () => {
        if(loggedUser === null) loginPopup.showModal();
        else{
            document.querySelector("#form-signup .form-error").textContent = "";
            registerPopup.dataset.id = gameId;
            registerPopup.showModal();
            getGame(gameId);
            document.querySelector("#game-title").textContent = gameName;
        }
    });

    document.querySelector(".games").appendChild(copia);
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
    document.querySelector("#game-platforms").textContent = "";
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

    fetch(url, {
        method: 'get',
    })
    .then((response) => {
        return response.json().then((data) => {
            if (response.ok) {
                insertPlatformListById(data.plataformas);
            }
            else {
                if (response.status === 422){
                    document.querySelector("#register-form .form-error").textContent = "Verifique os dados informados";
                }
                else
                    document.querySelector("#register-form .form-error").textContent = data.message;
            }
        })
    })
    .catch((error) => {
        console.error(error);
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
        response.json().then((data) => {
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
        response.json().then((data) => {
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
    }
}

getGamesList()
getGenreList()
getPlatformList()
defineUser(loggedUser)
