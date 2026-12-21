// ============================================================
// CONFIGURAÇÃO, ELEMENTOS E ESTADO
// ============================================================

const $ = (seletor) => document.querySelector(seletor);
const $$ = (seletor) => document.querySelectorAll(seletor);

const api_url = "http://127.0.0.1:5000/";

const screens = [$("#tela-registros"), $("#tela-perfil"), $("#tela-catalogo")];

const searchForm = $("#search-form");

const forms = [$("#form-login"), $("#form-signup")];

const loginPopup = $("#login");

const registerPopup = $("#registro");

const deletePopup = $("#delete");

const editProfilePopup = $("#profile-edit");

const deleteProfilePopup = $("#delete-profile");

const scoreSlider = $(".score-slider input");

const noScore = $("#no-score");

const saveRegisterBtn = $(".salvar-registro");

const deleteBtn = $(".deletar");

const deleteUserBtn = $(".confirmar-deletar-conta");

const saveUserEditBtn = $(".salvar-profile-edit");

const statusValidos = {
    quero_jogar: "Quero Jogar",
    jogarei_depois: "Jogarei Depois",
    jogando: "Jogando",
    joguei: "Joguei",
    zerei: "Zerei",
    aposentei: "Aposentei",
    guardei: "Guardei",
    abandonei: "Abandonei",
};

let loggedUser = null;

let currentStatus = "";

let registerBeingEdited = null;

try {
    loggedUser = JSON.parse(localStorage.getItem("user"));
} catch (error) {
    console.error(error);
}

// ============================================================
// UTILITÁRIOS
// ============================================================

const mensagemDeErro = (response, data) =>
    response.status === 422 ? "Verifique os dados informados" : data.message;

function formatDate(gameReleaseDate) {
    const partes = gameReleaseDate.split("-");
    const dia = partes[2];
    const mes = partes[1];
    const ano = partes[0];
    return `${dia}/${mes}/${ano}`;
}

// ============================================================
// NAVEGAÇÃO (telas e abas)
// ============================================================

const showScreen = (id) => {
    toHideList();
    $$(".user-sections a").forEach((btn) => {
        btn.classList.remove("active");
    });
    const tela = document.getElementById(id);
    tela.classList.remove("hidden");
    const botao = $(`[data-tela=${id}]`);
    botao.classList.add("active");
};

const toHideList = () => {
    screens.forEach((tela) => {
        tela.classList.add("hidden");
    });
};

const showForm = (id) => {
    toHideForms();
    $$(".form-btn").forEach((btn) => {
        btn.classList.remove("active");
    });
    const form = document.getElementById(id);
    form.classList.remove("hidden");
    const botao = $(`[data-aba=${id}]`);
    botao.classList.add("active");
};

const toHideForms = () => {
    forms.forEach((form) => {
        form.classList.add("hidden");
    });
};

// ============================================================
// CATÁLOGO DE JOGOS
// ============================================================

const getGamesList = () => {
    const texto = $("#search").value;
    const platform = $("#platform").value;
    const genre = $("#genre").value;

    const params = new URLSearchParams();
    if (texto) params.append("nome", texto.trim());
    if (genre) params.append("genero", genre);
    if (platform) params.append("plataforma", platform);

    const url = `${api_url}jogos?${params}`;

    fetch(url, {
        method: "get",
    })
        .then((response) => response.json())
        .then((data) => {
            $(".games").textContent = "";
            data.jogos.forEach((jogo) => insertGameList(jogo.id, jogo.nome, jogo.data_lancamento));

            const total = data.jogos.length;
            const text = total === 1 ? "1 jogo" : `${total} jogos`;
            $("#results-count").textContent = text;

            const noGames = $("#empty-games");
            noGames.classList.toggle("hidden", total !== 0);
        })
        .catch((error) => {
            console.error("Error:", error);
        });
};

const insertGameList = (gameId, gameName, gameReleaseDate) => {
    const molde = $("#modelo-card");
    const copia = molde.content.cloneNode(true);
    copia.querySelector(".game-name").textContent = gameName;
    copia.querySelector(".game-name").title = gameName;

    if (gameReleaseDate) {
        copia.querySelector(".calendar").textContent = formatDate(gameReleaseDate);
    } else {
        copia.querySelector(".calendar").textContent = "—";
    }

    copia.querySelector(".gamecard").dataset.id = gameId;

    copia.querySelector(".register").addEventListener("click", () => {
        if (loggedUser === null) loginPopup.showModal();
        else {
            $("#register-form .form-error").textContent = "";
            registerPopup.dataset.id = gameId;
            registerPopup.dataset.modo = "criar";
            resetRegisterForm();
            registerPopup.showModal();
            getGame(gameId);
            $("#game-title").textContent = gameName;
            $("#game-platforms").disabled = false;
            $("#registro h2").textContent = "Criar Registro";
        }
    });

    $(".games").appendChild(copia);
};

const limparFiltro = () => {
    $("#search").value = "";
    $("#platform").value = "";
    $("#genre").value = "";
    getGamesList();
};

const getGenreList = () => {
    const url = api_url + "generos";
    fetch(url, {
        method: "get",
    })
        .then((response) => response.json())
        .then((data) => {
            data.generos.forEach((genre) => insertGenreList(genre.id, genre.nome));
        })
        .catch((error) => {
            console.error("Error:", error);
        });
};

const insertGenreList = (genreId, genreName) => {
    const opcao = document.createElement("option");
    opcao.textContent = genreName;
    opcao.value = genreName;
    opcao.dataset.id = genreId;

    $("#genre").appendChild(opcao);
};

const getPlatformList = () => {
    const url = api_url + "plataformas";
    fetch(url, {
        method: "get",
    })
        .then((response) => response.json())
        .then((data) => {
            data.plataformas.forEach((platform) =>
                insertPlatformListByName(platform.id, platform.nome),
            );
        })
        .catch((error) => {
            console.error("Error:", error);
        });
};

const insertPlatformListByName = (platformId, platformName) => {
    const opcao = document.createElement("option");
    opcao.textContent = platformName;
    opcao.value = platformName;
    opcao.dataset.id = platformId;

    $("#platform").appendChild(opcao);
};

// ============================================================
// REGISTROS: formulário do popup
// ============================================================

const resetRegisterForm = () => {
    $("#register-form .form-error").textContent = "";
    $("#register-form").reset();
    scoreSlider.disabled = true;
    scoreSlider.value = 0;
    noScore.checked = true;
    noScore.disabled = false;
    $(".score-slider span").textContent = `${scoreSlider.value}/10`;
};

function fillRegisterForm(register) {
    registerBeingEdited = register;
    registerPopup.dataset.id = register.id;
    registerPopup.dataset.modo = "editar";

    $("#registro h2").textContent = "Editar Registro";
    $("#game-title").textContent = register.jogo.nome;

    $("#game-platforms").textContent = "";

    const opcao = document.createElement("option");
    opcao.textContent = register.plataforma.nome;
    opcao.value = register.plataforma.id;
    $("#game-platforms").appendChild(opcao);

    $("#game-platforms").disabled = true;

    $("#register-form .form-error").textContent = "";

    $("#game-status").value = register.status;

    $("#start-date-field").value = register.data_inicio;
    $("#end-date-field").value = register.data_fim;

    $("#detailed-review").value = register.review;

    $(".score-slider span").textContent = `${register.nota ?? 0}/10`;
    scoreSlider.value = register.nota ?? 0;

    if (register.nota !== null) {
        scoreSlider.disabled = false;
        noScore.checked = false;
        noScore.disabled = true;
    } else {
        scoreSlider.disabled = true;
        noScore.checked = true;
        noScore.disabled = false;
    }
}

const getGame = (id) => {
    const url = `${api_url}jogos/${id}`;
    $("#game-platforms").textContent = "";

    const opcao = document.createElement("option");
    opcao.textContent = "Carregando...";
    opcao.value = "";
    $("#game-platforms").appendChild(opcao);

    fetch(url, {
        method: "get",
    })
        .then((response) => {
            return response.json().then((data) => {
                if (response.ok) {
                    if (id === Number(registerPopup.dataset.id)) {
                        $("#game-platforms").textContent = "";
                        insertPlatformListById(data.plataformas);
                    }
                } else {
                    $("#game-platforms").textContent = "";
                    $("#register-form .form-error").textContent = mensagemDeErro(response, data);
                }
            });
        })
        .catch((error) => {
            $("#game-platforms").textContent = "";
            console.error(error);
            $("#register-form .form-error").textContent =
                "Não foi possível carregar as plataformas";
        });
};

const insertPlatformListById = (platforms) => {
    platforms.forEach((platform) => {
        const opcao = document.createElement("option");
        opcao.textContent = platform.nome;
        opcao.value = platform.id;
        $("#game-platforms").appendChild(opcao);
    });
};

const editRegister = () => {
    const registroOriginalDataInicio = registerBeingEdited.data_inicio ?? "";
    const registroOriginalDataFim = registerBeingEdited.data_fim ?? "";
    const novoRegistroDataInicio = $("#start-date-field").value;
    const novoRegistroDataFim = $("#end-date-field").value;

    $("#register-form .form-error").textContent = "";

    const mudancas = {};

    if ($("#game-status").value !== registerBeingEdited.status) {
        mudancas.status = $("#game-status").value;
    }
    if (!noScore.checked && Number(scoreSlider.value) !== registerBeingEdited.nota)
        mudancas.nota = Number(scoreSlider.value);
    if ($("#detailed-review").value !== (registerBeingEdited.review ?? ""))
        mudancas.review = $("#detailed-review").value;

    if (novoRegistroDataInicio !== registroOriginalDataInicio) {
        if (novoRegistroDataInicio === "") {
            $("#register-form .form-error").textContent = "Não é possível remover uma data";
            return null;
        } else mudancas.data_inicio = novoRegistroDataInicio;
    }

    if (novoRegistroDataFim !== registroOriginalDataFim) {
        if (novoRegistroDataFim === "") {
            $("#register-form .form-error").textContent = "Não é possível remover uma data";
            return null;
        } else mudancas.data_fim = novoRegistroDataFim;
    }

    return mudancas;
};

// ============================================================
// REGISTROS: lista e chamadas à API
// ============================================================

const getRegisters = () => {
    const params = new URLSearchParams();
    params.append("usuario_id", loggedUser.id);
    if (currentStatus) params.append("status", currentStatus);

    const url = `${api_url}registros?${params}`;
    fetch(url, {
        method: "get",
    })
        .then((response) => {
            return response.json().then((data) => {
                $(".articles").textContent = "";

                if (response.ok) {
                    data.registros.forEach((registro) => insertRegister(registro));

                    const total = data.registros.length;
                    const text = total === 1 ? "1 registro" : `${total} registros`;
                    $(".found p").textContent = text;

                    if (total === 0) {
                        $("#empty-articles").classList.remove("hidden");
                        $("#empty-articles .login-signup").classList.add("hidden");

                        if (currentStatus) {
                            $("#empty-articles p").textContent =
                                "Você ainda não tem registros com esse status";
                        } else $("#empty-articles p").textContent = "Você ainda não tem registros";
                    } else {
                        $("#empty-articles").classList.add("hidden");
                        $("#empty-articles .login-signup").classList.add("hidden");
                        $("#empty-articles p").textContent = "";
                    }
                } else {
                    $("#empty-articles").classList.remove("hidden");
                    $("#empty-articles p").textContent = mensagemDeErro(response, data);
                }
            });
        })
        .catch((error) => {
            console.error("Error:", error);
        });
};

const insertRegister = (register) => {
    const molde = $("#modelo-registro");
    const copia = molde.content.cloneNode(true);

    copia.querySelector("h2").textContent = register.jogo.nome;
    copia.querySelector(".platform-tags .tag").textContent = register.plataforma.nome;
    copia.querySelector(".status-tag .tag").textContent =
        statusValidos[register.status] ?? register.status;

    if (register.nota !== null) copia.querySelector(".score span").textContent = register.nota;
    else copia.querySelector(".score").classList.add("hidden");

    if (register.review) copia.querySelector(".review-template").textContent = register.review;
    else copia.querySelector(".review-template").classList.add("hidden");

    copia.querySelector(".start-value").textContent = register.data_inicio
        ? formatDate(register.data_inicio)
        : "—";
    copia.querySelector(".end-value").textContent = register.data_fim
        ? formatDate(register.data_fim)
        : "—";

    copia.querySelector(".review").dataset.id = register.id;

    copia.querySelector(".delete-btn").addEventListener("click", () => {
        deletePopup.dataset.id = register.id;
        $("#delete .form-error").textContent = "";
        deletePopup.showModal();
    });

    copia.querySelector(".edit-btn").addEventListener("click", () => {
        fillRegisterForm(register);

        registerPopup.showModal();
    });

    $(".articles").appendChild(copia);
};

const createRegister = (register) => {
    const url = `${api_url}registros?usuario_id=${loggedUser.id}`;
    saveRegisterBtn.disabled = true;
    fetch(url, {
        method: "post",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(register),
    })
        .then((response) => {
            return response.json().then((data) => {
                if (response.ok) {
                    $("#register-form .form-error").textContent = "";
                    registerPopup.close();
                    $("#register-form").reset();
                    scoreSlider.disabled = true;
                    $(".score-slider span").textContent = `${scoreSlider.value}/10`;
                    getRegisters();
                    updateProfileStats();
                } else {
                    $("#register-form .form-error").textContent = mensagemDeErro(response, data);
                }
            });
        })
        .catch((error) => {
            console.error("Error:", error);
            $("#register-form .form-error").textContent = "Não foi possível criar o registro.";
        })
        .finally(() => {
            saveRegisterBtn.disabled = false;
        });
};

const updateRegister = (id, changes) => {
    const params = new URLSearchParams();
    params.append("usuario_id", loggedUser.id);

    const url = `${api_url}registros/${id}?${params}`;
    saveRegisterBtn.disabled = true;
    fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
    })
        .then((response) => {
            return response.json().then((data) => {
                if (response.ok) {
                    registerPopup.close();
                    getRegisters();
                    updateProfileStats();
                } else {
                    $("#register-form .form-error").textContent = mensagemDeErro(response, data);
                }
            });
        })
        .catch((error) => {
            console.error("Error:", error);
            $("#register-form .form-error").textContent = "Não foi possível salvar o registro.";
        })
        .finally(() => {
            saveRegisterBtn.disabled = false;
        });
};

const deleteRegister = (id) => {
    const params = new URLSearchParams();
    params.append("usuario_id", loggedUser.id);

    const url = `${api_url}registros/${id}?${params}`;
    deleteBtn.disabled = true;
    fetch(url, {
        method: "delete",
    })
        .then((response) => {
            return response.json().then((data) => {
                if (response.ok) {
                    getRegisters();
                    updateProfileStats();
                    deletePopup.close();
                } else {
                    $("#delete .form-error").textContent = mensagemDeErro(response, data);
                }
            });
        })
        .catch((error) => {
            console.error("Error:", error);
            $("#delete .form-error").textContent = "Não foi possível excluir o registro.";
        })
        .finally(() => {
            deleteBtn.disabled = false;
        });
};

const changeFilter = (botao) => {
    activeFilter(botao);
    currentStatus = botao.dataset.status;
    getRegisters();
};

function activeFilter(botao) {
    $$(".status").forEach((btn) => {
        btn.classList.remove("active");
    });
    botao.classList.add("active");
}

// ============================================================
// USUÁRIO: login, cadastro e perfil
// ============================================================

const resetAccessForms = () => {
    $("#form-login .form-error").textContent = "";
    $("#form-signup .form-error").textContent = "";
    $("#form-login").reset();
    $("#form-signup").reset();
};

const userLogin = (email, password) => {
    const url = api_url + "login";
    fetch(url, {
        method: "post",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: email,
            senha: password,
        }),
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

                    $("#form-login .form-error").textContent = "";

                    loginPopup.close();
                } else {
                    $("#form-login .form-error").textContent = mensagemDeErro(response, data);
                }
            });
        })
        .catch((error) => {
            console.error("Error:", error);
        });
};

const userSignup = (email, username, password, birthdate) => {
    const url = api_url + "usuarios";
    fetch(url, {
        method: "post",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: email,
            username: username,
            senha: password,
            data_nascimento: birthdate,
        }),
    })
        .then((response) => {
            return response.json().then((data) => {
                if (response.ok) {
                    $("#form-signup .form-error").textContent = "";
                    userLogin(email, password);
                } else {
                    $("#form-signup .form-error").textContent = mensagemDeErro(response, data);
                }
            });
        })
        .catch((error) => {
            console.error("Error:", error);
        });
};

const defineUser = (user) => {
    const login = $(".login");
    const username = $$(".username");
    const email = $(".user-email");
    const notLogin = $("#empty-profile");
    const loginBtn = $(".login-signup");
    const profileBtn = $(".user");

    loggedUser = user;

    if (loggedUser === null) {
        login.classList.add("hidden");
        profileBtn.classList.add("hidden");
        notLogin.classList.remove("hidden");
        loginBtn.classList.remove("hidden");
        email.textContent = "";
        username.forEach((name) => {
            name.textContent = "";
        });
        $(".articles").textContent = "";
        $(".found p").textContent = "0 registros";

        $("#empty-articles").classList.remove("hidden");
        $("#empty-articles .login-signup").classList.remove("hidden");
        $("#empty-articles p").textContent = "Entre para ver seus registros";
        currentStatus = "";
        activeFilter($("#status-all"));

        $("#stat-total .number").textContent = "0";
        $("#stat-finished .number").textContent = "0";
        $("#stat-backlog .number").textContent = "0";
    } else {
        login.classList.remove("hidden");
        profileBtn.classList.remove("hidden");
        notLogin.classList.add("hidden");
        loginBtn.classList.add("hidden");
        email.textContent = loggedUser.email;
        username.forEach((name) => {
            name.textContent = loggedUser.username;
        });
        getRegisters();
        updateProfileStats();
    }
};

const updateProfileStats = () => {
    const url = `${api_url}registros?usuario_id=${loggedUser.id}`;
    fetch(url, {
        method: "get",
    })
        .then((response) => {
            return response.json().then((data) => {
                if (response.ok) {
                    const total = data.registros.length;
                    const totalBeaten = data.registros.filter(
                        (registro) => registro.status === "zerei",
                    ).length;
                    const totalBacklog = data.registros.filter(
                        (registro) => registro.status === "quero_jogar",
                    ).length;
                    const totalText = total === 1 ? "Registro" : "Registros";
                    const beatenText = totalBeaten === 1 ? "Jogo zerado" : "Jogos zerados";

                    $("#stat-total .number").textContent = total;
                    $("#stat-total .data-number").textContent = totalText;
                    $("#stat-finished .number").textContent = totalBeaten;
                    $("#stat-finished .data-number").textContent = beatenText;
                    $("#stat-backlog .number").textContent = totalBacklog;
                } else {
                    $("#stat-total .number").textContent = "—";
                    $("#stat-finished .number").textContent = "—";
                    $("#stat-backlog .number").textContent = "—";
                }
            });
        })
        .catch((error) => {
            console.error("Error:", error);
        });
};

const editProfile = () => {
    const originalDataNascimento = loggedUser.data_nascimento ?? "";
    const novaDataNascimento = $("#change-birth-date").value;
    const emailNovo = $("#change-email").value.trim();
    const usernameNovo = $("#change-username").value.trim();

    $("#profile-edit .form-error").textContent = "";

    const mudancas = {};

    if (emailNovo !== loggedUser.email.trim()) {
        if (emailNovo === "") {
            $("#profile-edit .form-error").textContent = "Não é um email válido";
            return null;
        } else mudancas.email = emailNovo;
    }

    if (usernameNovo !== loggedUser.username.trim()) {
        if (usernameNovo === "") {
            $("#profile-edit .form-error").textContent = "Não é um nome válido";
            return null;
        } else mudancas.username = usernameNovo;
    }

    if (originalDataNascimento !== novaDataNascimento) {
        if (novaDataNascimento === "") {
            $("#profile-edit .form-error").textContent = "Não é possível remover uma data";
            return null;
        } else mudancas.data_nascimento = novaDataNascimento;
    }

    return mudancas;
};

const updateUser = (changes) => {
    const url = `${api_url}usuarios/${loggedUser.id}?usuario_id=${loggedUser.id}`;

    saveUserEditBtn.disabled = true;
    fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
    })
        .then((response) => {
            return response.json().then((data) => {
                if (response.ok) {
                    loggedUser = data;

                    try {
                        localStorage.setItem("user", JSON.stringify(data));
                    } catch (error) {
                        console.error("Error", error);
                    }

                    defineUser(loggedUser);

                    editProfilePopup.close();
                } else {
                    $("#profile-edit .form-error").textContent = mensagemDeErro(response, data);
                }
            });
        })
        .catch((error) => {
            console.error("Error", error);
            $("#profile-edit .form-error").textContent = "Não foi possível salvar as mudanças";
        })
        .finally(() => {
            saveUserEditBtn.disabled = false;
        });
};

const deleteUser = () => {
    const params = new URLSearchParams();
    params.append("usuario_id", loggedUser.id);

    const url = `${api_url}usuarios/${loggedUser.id}?${params}`;
    deleteUserBtn.disabled = true;
    fetch(url, {
        method: "delete",
    })
        .then((response) => {
            return response.json().then((data) => {
                if (response.ok) {
                    try {
                        localStorage.removeItem("user");
                    } catch (error) {
                        console.error("Error:", error);
                    }

                    defineUser(null);
                    deleteProfilePopup.close();
                } else {
                    $("#delete-profile .form-error").textContent = mensagemDeErro(response, data);
                }
            });
        })
        .catch((error) => {
            console.error("Error:", error);
            $("#delete-profile .form-error").textContent = "Não foi possível excluir o usuário.";
        })
        .finally(() => {
            deleteUserBtn.disabled = false;
        });
};

// ============================================================
// EVENTOS: navegação
// ============================================================

$("#profile-btn").addEventListener("click", () => {
    showScreen($("#profile-btn").dataset.tela);
});

$$(".user-sections a").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
        evento.preventDefault();
        showScreen(botao.dataset.tela);
    });
});

$("#register-banner-btn").addEventListener("click", (evento) => {
    evento.preventDefault();
    showScreen("tela-catalogo");
});

$("#edit-profile-btn").addEventListener("click", () => {
    $("#change-email").value = loggedUser.email;
    $("#change-username").value = loggedUser.username;
    $("#change-birth-date").value = loggedUser.data_nascimento;
    $("#profile-edit .form-error").textContent = "";
    editProfilePopup.showModal();
});

// ============================================================
// EVENTOS: catálogo
// ============================================================

searchForm.addEventListener("submit", (evento) => {
    evento.preventDefault();
});

$$(".clear-filter").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
        evento.preventDefault();
        limparFiltro();
    });
});

$("#search").addEventListener("input", getGamesList);

$$("#platform, #genre").forEach((campo) => {
    campo.addEventListener("change", getGamesList);
});

// ============================================================
// EVENTOS: registros
// ============================================================

$$(".fechar-registro").forEach((botao) => {
    botao.addEventListener("click", () => {
        registerPopup.close();
    });
});

$$(".status").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
        evento.preventDefault();
        changeFilter(botao);
    });
});

saveRegisterBtn.addEventListener("click", (evento) => {
    evento.preventDefault();

    if (registerPopup.dataset.modo == "editar") {
        const changes = editRegister();

        if (changes === null) return;

        if (Object.keys(changes).length === 0) {
            $("#register-form .form-error").textContent = "Nenhuma alteração para salvar";
            return;
        }
        updateRegister(Number(registerPopup.dataset.id), changes);
    } else {
        const register = {
            jogo_id: Number(registerPopup.dataset.id),
            plataforma_id: Number($("#game-platforms").value),
            status: $("#game-status").value,
        };

        if (!noScore.checked) register.nota = Number(scoreSlider.value);

        if ($("#start-date-field").value) register.data_inicio = $("#start-date-field").value;

        if ($("#end-date-field").value) register.data_fim = $("#end-date-field").value;

        if ($("#detailed-review").value) register.review = $("#detailed-review").value;

        createRegister(register);
    }
});

scoreSlider.addEventListener("input", () => {
    $(".score-slider span").textContent = `${scoreSlider.value}/10`;
});

noScore.addEventListener("change", () => {
    scoreSlider.disabled = noScore.checked;
});

$$(".fechar-delete").forEach((botao) => {
    botao.addEventListener("click", () => {
        deletePopup.close();
    });
});

deleteBtn.addEventListener("click", () => {
    deleteRegister(Number(deletePopup.dataset.id));
});

// ============================================================
// EVENTOS: acesso e perfil
// ============================================================

$$(".login-signup").forEach((botao) => {
    botao.addEventListener("click", () => {
        loginPopup.showModal();
        resetAccessForms();
    });
});

$("#fechar-login").addEventListener("click", () => {
    loginPopup.close();
});

$$(".form-btn").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
        evento.preventDefault();
        resetAccessForms();
        showForm(botao.dataset.aba);
    });
});

$("#form-login").addEventListener("submit", (evento) => {
    evento.preventDefault();
    $("#form-login .form-error").textContent = "";
    const email = evento.target.querySelector("[name=email-login]").value;
    const password = evento.target.querySelector("[name=password-login]").value;
    userLogin(email, password);
});

$("#form-signup").addEventListener("submit", (evento) => {
    evento.preventDefault();
    $("#form-signup .form-error").textContent = "";
    const email = evento.target.querySelector("[name=email-signup]").value;
    const username = evento.target.querySelector("[name=username]").value;
    const password = evento.target.querySelector("[name=password-signup]").value;
    const birthdate = evento.target.querySelector("[name=birth-date]").value;
    userSignup(email, username, password, birthdate);
});

$(".exit-btn").addEventListener("click", () => {
    try {
        localStorage.removeItem("user");
    } catch (error) {
        console.error("Error", error);
    }
    defineUser(null);
});

$(".fechar-profile-edit").addEventListener("click", () => {
    editProfilePopup.close();
});

$(".deletar-conta").addEventListener("click", () => {
    editProfilePopup.close();
    $("#delete-profile .form-error").textContent = "";
    deleteProfilePopup.showModal();
});

$$(".fechar-delete-profile").forEach((botao) => {
    botao.addEventListener("click", () => {
        deleteProfilePopup.close();
    });
});

deleteUserBtn.addEventListener("click", () => {
    deleteUser();
});

saveUserEditBtn.addEventListener("click", () => {
    $("#profile-edit .form-error").textContent = "";

    const changes = editProfile();

    if (changes === null) return;

    if (Object.keys(changes).length === 0) {
        $("#profile-edit .form-error").textContent = "Nenhuma alteração para salvar";
        return;
    }
    updateUser(changes);
});

// ============================================================
// INICIALIZAÇÃO
// ============================================================

getGamesList();

getGenreList();

getPlatformList();

defineUser(loggedUser);