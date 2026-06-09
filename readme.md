# Wallet Virtual

Proyecto final desarrollado para el Módulo 2 de Fundamentos de Desarrollo Front-End.
by Vanessa Ávila

La aplicación simula una billetera virtual permitiendo iniciar sesión, visualizar saldo y registrar movimientos financieros utilizando LocalStorage para persistir la información.

## Credenciales de prueba

**Email:** admin@mail.com
**Contraseña:** 1234

---

## Páginas del proyecto

### Login (index.html)

Página de acceso al sistema.

Permite validar las credenciales del usuario y controlar el acceso a las demás secciones de la aplicación.

### Menú / Inicio (menu.html)

Pantalla principal de la billetera.

Muestra información general del usuario, saldo disponible y accesos a las funcionalidades principales.

### Movimientos (transactions.html)

Permite visualizar el historial de movimientos registrados por el usuario.

Se muestran ingresos y egresos almacenados en LocalStorage.

### Depósitos (deposit.html)

Permite realizar ingresos a la cuenta del usuario por un monto mínimo de $1.000 pesos

### Enviar dinero (sendmoney.html)

Permite visualizar y administrar la lista de contactos disponibles para realizar transferencias.

### Cerrar Sesión

El sistema elimina la sesión activa y redirige nuevamente al login.

---

## Tecnologías utilizadas

- HTML5
- CSS3
- Bootstrap 5
- JavaScript
- jQuery
- LocalStorage

---

## Funcionalidades implementadas

- Inicio y cierre de sesión.
- Validación de credenciales.
- Persistencia de datos mediante LocalStorage.
- Gestión de contactos.
- Registro y visualización de movimientos.
- Simulación de transferencias.
- Navegación entre páginas.
