//cada que cargue una página, se limpia el mensaje y se muestra el menú

window.addEventListener("pageshow", function () {
    let mensaje = document.getElementById("mensaje");
    let menu = document.getElementById("menu-container");

    if (mensaje) {
        mensaje.innerHTML = "";
    }
    if (menu) {
        menu.style.opacity = "1";
    }

});
document.addEventListener("click", function (event) {
    limpiarMensaje();
    limpiarMensajeModal();
});
//se ejecuta el código una vez que el DOM esté completamente cargado
document.addEventListener("DOMContentLoaded", function () {
    inicializarDatos();
    if (!preguntarPagina("login-container") && !validarSesion()) {
        window.location.href = "index.html";
        return;
    }

    if (preguntarPagina("login-container")) {
        let formulario = document.getElementById("loginForm");
        formulario.onsubmit = function (event) {

            event.preventDefault();
            limpiarMensaje();
            let email = document.getElementById("email").value;
            let password = document.getElementById("password").value;
            let formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (email.trim() === "" || password.trim() === "") {
                mostrarMensaje("danger", "Debe completar todos los campos");
                return;
            }
            if (!formatoCorreo.test(email)) {
                mostrarMensaje("danger", "Debe ingresar un correo válido.");
                return;
            }
            if (email !== "admin@mail.com" && password !== "1234") {
                mostrarMensaje("danger", "Correo o contraseña incorrectos");
                return;
            }
            limpiarMensaje();
            mostrarMensaje("success", "Login exitoso! Bienvenid@");
            localStorage.setItem("usuarioActivo", "true");
            localStorage.setItem("inicioSesion", Date.now());
            setTimeout(function () {
                window.location.href = "menu.html";
            }, 500);
        }
    } else if (preguntarPagina("menu-container")) {
        let btnDepositar = document.getElementById("deposit-btn");
        let btnEnviar = document.getElementById("sendmoney-btn");
        let btnMovimientos = document.getElementById("transactions-btn");
        let btnCerrarSesion = document.getElementById("logout-btn");

        let saldoElemento = document.getElementById("saldo");
        let saldo = Number(localStorage.getItem("saldo"));
        saldoElemento.textContent = "$" + saldo.toLocaleString("es-CL");

        btnDepositar.onclick = function (event) {
            event.preventDefault();
            redirigir("Redirigiendo a Depósito...", "deposit.html");
        }
        btnEnviar.onclick = function (event) {
            event.preventDefault();
            redirigir("Redirigiendo a Envío de Dinero...", "sendmoney.html");
        }
        btnMovimientos.onclick = function (event) {
            event.preventDefault();
            redirigir("Redirigiendo a Últimos Movimientos...", "transactions.html");
        }
        btnCerrarSesion.addEventListener("click", function () {
            cerrarSesion();
        });

    } else if (preguntarPagina("deposit-container")) {
        let saldoElemento = document.getElementById("saldo");
        let formulario = document.querySelector("form");

        // Mostrar saldo actual
        let saldo = Number(localStorage.getItem("saldo"));
        saldoElemento.textContent = "$" + saldo.toLocaleString("es-CL");

        formulario.onsubmit = function (event) {

            event.preventDefault();
            limpiarMensaje();

            let deposito = Number(document.getElementById("depositAmount").value);
            if (deposito < 1000) {
                mostrarMensaje("danger", "El monto minimo para depositar es de $1.000 pesos");
                return;
            }

            let asunto = prompt("Ingresa un asunto para el depósito");
            if (!asunto || asunto.trim() === "") {
                return;
            }
            saldo += deposito;
            localStorage.setItem("saldo", saldo);
            registrarMovimiento(asunto, deposito);
            limpiarMensaje();
            window.location.reload();

        }
    } else if (preguntarPagina("transactions-container")) {
        let movimientos = JSON.parse(localStorage.getItem("movimientos"));
        let listaMovimientos = document.getElementById("movimientos-list");

        cargarLista(movimientos, listaMovimientos, crearMovimientoHTML, `<li class="list-group-item text-center mt-3">No hay movimientos registrados.</li>`);

    } else if (preguntarPagina("sendmoney-container")) {
        let contactos = JSON.parse(localStorage.getItem("contactos"));
        let lista = document.getElementById("contactList");
        let saldo = Number(localStorage.getItem("saldo"));

        cargarLista(contactos, lista, crearContactoHTML, `<div class="list-group-item text-center mt-3">No hay contactos registrados.</div>`);

        let formulario = document.getElementById("sendMoneyForm");
        let buscador = document.getElementById("searchContact");

        let btnGuardarContacto = document.getElementById("saveContactBtn");
        btnGuardarContacto.addEventListener("click", function () {
            agregarContacto();
        });

        buscar_porTecla(buscador, "#contactList a");
        listaActiva();

        formulario.addEventListener("submit", function (event) { //transfiere a contacto

            event.preventDefault();
            limpiarMensaje();

            let contactoSeleccionado = document.querySelector("#contactList .active");

            if (!contactoSeleccionado) {//return si no hay contacto seleccionado y mostrar mensaje de error
                mostrarMensaje("danger", "Seleccione un contacto.");
                return;
            }

            let nombreContacto = contactoSeleccionado.querySelector("h5").textContent;//extraer el h5
            let monto = Number(prompt("¿Cuánto dinero desea enviar?"));

            if (isNaN(monto) || monto <= 1000) {// Si el monto no es un número o menor o igual a 0, mostrar mensaje de error y retornar
                mostrarMensaje("danger", "El monto minimo para transferir es de $1.000 pesos");
                return;
            }
            if (monto > saldo) {
                mostrarMensaje("danger", "Su saldo actual $" + saldo.toLocaleString("es-CL") + " es insuficiente para esta transferencia");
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
                tipo: "Transferencia recibida",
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
    return document.getElementById(nombrePagina);
}
function redirigir(mensajeTexto, pagina) {
    document.getElementById("menu-container").style.opacity = "0";//ocultar menú al redirigir (botones invisibles)
    let mensaje = document.getElementById("btn-redirigir");
    mensaje.innerHTML = `
        <div class="text-center">
            <div class="spinner-border text-secondary" role="status"></div>
            <p>${mensajeTexto}</p>
        </div>
    `;

    setTimeout(function () {
        window.location.href = pagina;
    }, 500);
}
function mostrarMensaje(tipoAlerta, alerta) {
    let mensaje = document.getElementById("mensaje");
    if (!mensaje) return;
    mensaje.innerHTML = ` <div class="alert alert-${tipoAlerta} text-center" role="alert">${alerta}</div>`;
}
function mostrarMensajeError_Modal(alerta) {
    let mensaje = document.getElementById("mensajeModal");
    if (!mensaje) return;
    mensaje.innerHTML = ` <div class="alert alert-danger text-center mb-1" role="alert">${alerta}</div>`;
}
function limpiarMensaje() {
    let mensaje = document.getElementById("mensaje");
    if (!mensaje) return;
    mensaje.innerHTML = "";
}
function limpiarMensajeModal() {

    let mensajeModal =
        document.getElementById("mensajeModal");

    if (mensajeModal) {
        mensajeModal.innerHTML = "";
    }
}
function registrarMovimiento(tipo, monto) {
    let movimientos = JSON.parse(localStorage.getItem("movimientos"));

    movimientos.push({
        tipo: tipo,
        monto: monto
    });

    localStorage.setItem("movimientos", JSON.stringify(movimientos));
}
function buscar_porTecla(input, lista) {
    input.addEventListener("input", function () {//se activa cada vez que el usuario escribe en el campo de búsqueda
        limpiarMensaje();

        let textoBusqueda = input.value.toLowerCase();
        let elementos = document.querySelectorAll(lista);

        elementos.forEach(function (elemento) {// Recorrer cada elemento para mostrar u ocultar según el texto de búsqueda
            let textoElemento = elemento.textContent.toLowerCase();// Obtener el texto del elemento y convertirlo a minúsculas para comparación
            if (textoElemento.includes(textoBusqueda)) {// Si el texto del elemento incluye el texto de búsqueda, se muestra el elemento;
                elemento.style.display = "";
            } else {// Si no, se oculta el contacto
                elemento.style.display = "none";
            }
        });
    });
}
function listaActiva() {

    let lista = document.getElementById("contactList");

    lista.addEventListener("click", function (event) {

        event.preventDefault();

        let contacto = event.target.closest(".list-group-item");

        if (!contacto) return;

        let estabaActivo = contacto.classList.contains("active");

        document
            .querySelectorAll("#contactList .list-group-item")
            .forEach(item => item.classList.remove("active"));

        if (!estabaActivo) {
            contacto.classList.add("active");
        }

    });
    document.addEventListener("click", function (event) {
        let botonEnviar = document.getElementById("btnEnviarDinero");

        if (!lista.contains(event.target) && !botonEnviar.contains(event.target)) {

            document.querySelectorAll("#contactList .list-group-item")
                .forEach(item => item.classList.remove("active"));
        }

    });
}
function agregarContacto() {
    limpiarMensajeModal();
    let nombre = document.getElementById("contactName").value.trim();
    let cbu = document.getElementById("contactCbu").value.trim();
    let alias = document.getElementById("contactAlias").value.trim();
    let banco = document.getElementById("contactBank").value.trim();
    let inputsModal = document.querySelectorAll("#contactForm input");

    inputsModal.forEach(function (input) {
        input.addEventListener("input", function () {
            limpiarMensajeModal();
        });

    });
    if (!nombre || !cbu || !alias || !banco) {
        mostrarMensajeError_Modal("Debe completar todos los campos.");
        return;
    }

    let contactos = JSON.parse(localStorage.getItem("contactos"));
    contactos.push({
        nombre,
        cbu,
        alias,
        banco
    });

    localStorage.setItem("contactos", JSON.stringify(contactos));;
    document.getElementById("contactForm").reset();

    let modalElemento = document.getElementById("agregarContacto");
    let modal = bootstrap.Modal.getInstance(modalElemento);
    modal.hide();

    window.location.reload();
}
function cargarLista(datos, contenedor, htmlElemento, mensajeVacio) {

    if (datos.length === 0) {
        contenedor.innerHTML = mensajeVacio;
        return;
    }

    datos.forEach(function (item) {
        contenedor.innerHTML += htmlElemento(item);
    });

}
function crearMovimientoHTML(movimiento) {

    return `
        <li class="list-group-item">
            <div class="row">
                <div class="col-7">${movimiento.tipo}</div>
                <div class="col-5 d-flex justify-content-between">
                    <span>$</span>
                    <span>${movimiento.monto.toLocaleString("es-CL")}</span>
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

    const treintaMinutos = 30 * 60 * 1000;

    if (tiempoTranscurrido > treintaMinutos) {
        cerrarSesion();
        return false;
    }
    return true;
}
function cerrarSesion() {
    localStorage.removeItem("usuarioActivo");
    localStorage.removeItem("inicioSesion");
}