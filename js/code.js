$(window).on("pageshow", function () {
    limpiarMensaje();
    $(".container").hide().fadeIn(500);
});

$(function () {
    $(document).on("click input", function () {
        localStorage.setItem("inicioSesion", Date.now());
    });
    inicializarDatos();
    if (!preguntarPagina("login-container") && !validarSesion()) {
        window.location.href = "index.html";
        return;
    }

    if (preguntarPagina("login-container")) {
        let mensajeExpiracion = localStorage.getItem("sesionExpirada");

        if (mensajeExpiracion) {
            mostrarMensaje("warning", mensajeExpiracion);
            localStorage.removeItem("sesionExpirada");
        }
        $("#email, #password").on("input", function () {
            limpiarMensaje();
        });
        $("#loginForm").submit(function (event) {

            event.preventDefault();
            limpiarMensaje();

            let email = $("#email").val().trim();
            let password = $("#password").val().trim();
            let formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (email === "" || password === "") {
                mostrarMensaje("danger", "Debe completar todos los campos");
                return;
            }
            if (!formatoCorreo.test(email)) {
                mostrarMensaje("danger", "Debe ingresar un correo válido.");
                return;
            }
            if (email !== "admin@mail.com" || password !== "1234") {
                mostrarMensaje("danger", "Correo o contraseña incorrectos");
                return;
            }
            mostrarMensaje("success", "Login exitoso! Bienvenid@");
            localStorage.setItem("usuarioActivo", "true");
            localStorage.setItem("inicioSesion", Date.now());
            setTimeout(function () {
                window.location.href = "menu.html";
            }, 500);
        });
    } else if (preguntarPagina("menu-container")) {
        let saldo = Number(localStorage.getItem("saldo"));
        $("#saldo").text("$" + saldo.toLocaleString("es-CL"));

        $("#deposit-btn").click(function (event) {
            event.preventDefault();
            redirigir("Redirigiendo a Depósito...", "deposit.html");
        });
        $("#sendmoney-btn").click(function (event) {
            event.preventDefault();
            redirigir("Redirigiendo a Envío de Dinero...", "sendmoney.html");
        });
        $("#transactions-btn").click(function (event) {
            event.preventDefault();
            redirigir("Redirigiendo a Últimos Movimientos...", "transactions.html");
        });
        $("#logout-btn").click(cerrarSesion);
    } else if (preguntarPagina("deposit-container")) {
        // Mostrar saldo actual
        let saldo = Number(localStorage.getItem("saldo"));
        $("#saldo").text("$" + saldo.toLocaleString("es-CL"));

        $("#depositAmount").on("input", function () {
            limpiarMensaje();
        });
        $("#depositForm").submit(function (event) {

            event.preventDefault();
            limpiarMensaje();

            let deposito = Number($("#depositAmount").val());
            if (deposito < 1000) {
                mostrarMensaje("danger", "El monto minimo para depositar es de $1.000 pesos");
                return;
            }

            saldo += deposito;
            localStorage.setItem("saldo", saldo);
            registrarMovimiento("Depósito", deposito);
            mostrarMensaje("success", `Depósito realizado por $${deposito.toLocaleString("es-CL")}`);
            $("#saldo").text("$" + saldo.toLocaleString("es-CL"));
        });
    } else if (preguntarPagina("transactions-container")) {
        let movimientos = JSON.parse(localStorage.getItem("movimientos"));
        mostrarMovimientos(movimientos);

        $("#filtroMovimientos").change(function () {
            let filtro = $(this).val();

            if (filtro === "todos") {
                mostrarMovimientos(movimientos);
                return;
            }

            let movimientosFiltrados = movimientos.filter(function (movimiento) {
                let tipo = movimiento.tipo
                    .toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "");
                return tipo.includes(filtro);
            });

            mostrarMovimientos(movimientosFiltrados);
        });
    } else if (preguntarPagina("sendmoney-container")) {
        let contactos = JSON.parse(localStorage.getItem("contactos"));
        let saldo = Number(localStorage.getItem("saldo"));

        cargarLista(contactos, $("#contactList")[0], crearContactoHTML, `<div class="list-group-item text-center mt-3">No hay contactos registrados.</div>`);

        $("#saveContactBtn").click(agregarContacto);

        $("#contactForm input").on("input", function () {
            limpiarMensaje("Modal");
        });

        $("#agregarContacto").on("shown.bs.modal", function () {
            limpiarMensaje("Modal");
            $("#contactForm")[0].reset();
        });

        buscarPorTecla("#searchContact", contactos);
        listaActiva();

        $("#sendMoneyForm").submit(function (event) {

            event.preventDefault();
            limpiarMensaje();
            let contactoSeleccionado = $("#contactList .active");

            if (contactoSeleccionado.length === 0) {
                mostrarMensaje("danger", "Seleccione un contacto.");
                return;
            }

            let nombreContacto = contactoSeleccionado.find("h5").text();
            let monto = Number(prompt("¿Cuánto dinero desea enviar?"));

            if (isNaN(monto) || monto < 1000) {
                mostrarMensaje("danger", "El monto minimo para transferir es de $1.000 pesos");
                return;
            }
            if (monto > saldo) {
                mostrarMensaje("danger", `Su saldo actual $${saldo.toLocaleString("es-CL")} es insuficiente para esta transferencia`);
                return;
            }
            saldo -= monto;
            localStorage.setItem("saldo", saldo);
            registrarMovimiento(`Transferencia a ${nombreContacto}`, -monto);
            mostrarMensaje("success", "Transferencia exitosa!");
        });
    }
});

function inicializarDatos() {

    if (!localStorage.getItem("saldo")) {
        localStorage.setItem("saldo", 60000);
    }

    if (!localStorage.getItem("movimientos")) {
        let movimientosIniciales = [
            {
                tipo: "Depósito inicial",
                monto: 100000
            },
            {
                tipo: "Compra en línea",
                monto: -60000
            },
            {
                tipo: "Depósito Ingresado",
                monto: 20000
            }
        ];
        localStorage.setItem("movimientos", JSON.stringify(movimientosIniciales));
    }

    if (!localStorage.getItem("contactos")) {

        let contactosIniciales = [
            {
                nombre: "John Doe",
                cbu: "1234567890",
                alias: "john.doe",
                banco: "ABC Bank"
            },
            {
                nombre: "Jane Smith",
                cbu: "987654321",
                alias: "jane.smith",
                banco: "XYZ Bank"
            }
        ];

        localStorage.setItem(
            "contactos",
            JSON.stringify(contactosIniciales)
        );
    }

}
function preguntarPagina(nombrePagina) {
    return $("#" + nombrePagina).length > 0;
}
function redirigir(mensajeTexto, pagina) {

    $("#menu-container").css("opacity", "0");

    $("#btn-redirigir").html(`
        <div class="text-center">
            <div class="spinner-border text-secondary" role="status"></div>
            <p>${mensajeTexto}</p>
        </div>
    `);

    setTimeout(function () {
        window.location.href = pagina;
    }, 500);
}
function mostrarMensaje(tipoAlerta, alerta, contenedor = "") {
    $("#mensaje" + contenedor).stop(true, true).hide()
        .html(`
            <div class="alert alert-${tipoAlerta} text-center" role="alert">
                ${alerta}
            </div>
        `)
        .fadeIn(300).delay(5000).fadeOut(300);
}
function limpiarMensaje(contenedor = "") {
    $("#mensaje" + contenedor).stop(true, true).fadeOut(300);
}
function registrarMovimiento(tipo, monto) {
    let movimientos = JSON.parse(localStorage.getItem("movimientos"));

    movimientos.push({
        tipo: tipo,
        monto: monto
    });

    localStorage.setItem("movimientos", JSON.stringify(movimientos));
}
function buscarPorTecla(input, lista) {
    $(input).on("input", function () {

        limpiarMensaje();
        let textoBusqueda = $(this).val().toLowerCase();

        let datosFiltrados = lista.filter(function (contacto) {
            return (
                contacto.nombre.toLowerCase().includes(textoBusqueda) ||
                contacto.alias.toLowerCase().includes(textoBusqueda) ||
                contacto.banco.toLowerCase().includes(textoBusqueda) ||
                contacto.cbu.toLowerCase().includes(textoBusqueda)
            );

        });

        let listaContactos = $("#contactList");
        listaContactos.hide();

        cargarLista(datosFiltrados, listaContactos[0], crearContactoHTML,
            `<div class="list-group-item text-center my-3">
                No hay contactos registrados.
            </div>`
        );
        listaContactos.fadeIn(200);
    });
}
function listaActiva() {
    $("#btnEnviarDinero").hide();
    $("#contactList").on("click", function (event) {

        event.preventDefault();

        let contacto = $(event.target).closest(".list-group-item");
        if (!contacto.length) return;

        let estabaActivo = contacto.hasClass("active");
        $("#contactList .list-group-item").removeClass("active");

        if (!estabaActivo) {
            contacto.addClass("active");
            $("#btnEnviarDinero").fadeIn(200);
        } else {
            $("#btnEnviarDinero").fadeOut(200);
        }

    });
    $(document).on("click", function (event) {
        limpiarMensaje();
        let botonEnviar = $("#btnEnviarDinero")[0];
        let lista = $("#contactList")[0];
        if (!lista.contains(event.target) && !botonEnviar.contains(event.target)) {
            $("#contactList .list-group-item").removeClass("active");
            $("#btnEnviarDinero").fadeOut(200);
        }

    });
}
function agregarContacto() {
    limpiarMensaje("Modal");
    let nombre = $("#contactName").val().trim();
    let cbu = $("#contactCbu").val().trim();
    let alias = $("#contactAlias").val().trim();
    let banco = $("#contactBank").val().trim();

    if (!nombre || !cbu || !alias || !banco) {
        mostrarMensaje("danger", "Debe completar todos los campos.", "Modal");
        return
    }

    let contactos = JSON.parse(localStorage.getItem("contactos"));
    contactos.push({
        nombre,
        cbu,
        alias,
        banco
    });

    localStorage.setItem("contactos", JSON.stringify(contactos));
    $("#contactForm")[0].reset();

    let modal = bootstrap.Modal.getInstance($("#agregarContacto")[0]);
    modal.hide();
    window.location.reload();
}
function cargarLista(datos, contenedor, htmlElemento, mensajeVacio) {
    if (datos.length === 0) {
        contenedor.innerHTML = mensajeVacio;
        return;
    }
    contenedor.innerHTML = datos.map(htmlElemento).join("");
}
function crearMovimientoHTML(movimiento) {
    let color = "secondary";
    let icono = movimiento.monto < 0 ? "↓" : "↑";
    if (Number(movimiento.monto) < 0) {
        color = "danger";
    } else {
        color = "success";
    }
    return `
        <li class="list-group-item list-group-item-action">
            <div class="row">
                <div class="col-7">${movimiento.tipo}</div>
                <div class="col-5 d-flex justify-content-between">
                    <span>$</span>
                    <span class="text-${color}">
                    $${movimiento.monto.toLocaleString("es-CL")}    ${icono}
                    </span>
                </div>
            </div>
        </li>
    `;
}
function crearContactoHTML(contacto) {

    return `
        <a href="#" class="list-group-item list-group-item-action">
            <div class="d-flex w-100 justify-content-between">
                <h5 class="mb-1">${contacto.nombre}</h5>
                <small>Banco: ${contacto.banco}</small>
            </div>
            <p class="mb-1">Cuenta: ${contacto.cbu}</p>
            <small>Alias: ${contacto.alias}</small>
        </a>
    `;
}
function validarSesion() {
    let usuarioActivo = localStorage.getItem("usuarioActivo");
    let inicioSesion = localStorage.getItem("inicioSesion");

    if (!usuarioActivo || !inicioSesion) {
        return false;
    }

    let tiempoTranscurrido = Date.now() - Number(inicioSesion);

    const TREINTA_MINUTOS = 30 * 60 * 1000;

    if (tiempoTranscurrido > TREINTA_MINUTOS) {
        localStorage.setItem("sesionExpirada", "Su sesión ha expirado por inactividad.");
        cerrarSesion();
        return false;
    }
    return true;
}
function cerrarSesion() {

    localStorage.removeItem("usuarioActivo");
    localStorage.removeItem("inicioSesion");
}
function mostrarMovimientos(movimientos) {

    let listaMovimientos = $("#movimientos-list")[0];
    $("#movimientos-list").empty();

    cargarLista(movimientos, listaMovimientos, crearMovimientoHTML,
        `<li class="list-group-item text-center mt-3">
            No hay movimientos registrados.
        </li>`
    );
}