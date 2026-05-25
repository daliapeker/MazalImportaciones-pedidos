const contenedorProductos = document.getElementById("productos")
const buscador = document.getElementById("buscador")
const filtroCategoria = document.getElementById("filtro-categoria")
const carritoContainer = document.getElementById("carrito-container")
const totalElement = document.getElementById("total")
const formularioPedido = document.getElementById("formulario-pedido")
const botonFinalizar = document.getElementById("boton-finalizar")
const seccionFormulario = document.getElementById("seccion-formulario")

let productos = []
let carrito = []
let temporizadorInactividad

const carritoGuardado = localStorage.getItem("carrito")

if (carritoGuardado) {

    carrito = JSON.parse(carritoGuardado)

}

async function obtenerProductos() {

    try {

        const response = await fetch("./data/productos.json")

        productos = await response.json()

        renderizarProductos(productos)

        renderizarCarrito()

    } catch (error) {

        console.error("Error al cargar productos", error)

    }

}

function renderizarProductos(arrayProductos) {

    contenedorProductos.innerHTML = ""

    arrayProductos.forEach(producto => {

        contenedorProductos.innerHTML += `
        
            <div class="card-producto">

                <img 
                    src="${producto.imagen}" 
                    alt="${producto.nombre}"
                    class="producto-imagen"
                >

                <h3>${producto.nombre}</h3>

                <p>Categoría: ${producto.categoria}</p>

                <p>Unidad: ${producto.unidad}</p>

                <p class="precio">$${producto.precio}</p>

                <button
                    class="boton-agregar"
                    data-id="${producto.id}"
                >
                    Agregar al carrito
                </button>

            </div>

        `

    })

    activarBotonesAgregar()

}

obtenerProductos()

buscador.addEventListener("input", filtrarProductos)

filtroCategoria.addEventListener("change", filtrarProductos)

formularioPedido.addEventListener("submit", finalizarPedido)

botonFinalizar.addEventListener("click", () => {

    seccionFormulario.scrollIntoView({
        behavior: "smooth"
    })

})

document.addEventListener("click", reiniciarTemporizador)

document.addEventListener("keydown", reiniciarTemporizador)

document.addEventListener("mousemove", reiniciarTemporizador)


function filtrarProductos() {

    const textoBuscado = buscador.value.toLowerCase()

    const categoriaSeleccionada = filtroCategoria.value

    let productosFiltrados = productos.filter(producto => {

        const coincideBusqueda = producto.nombre.toLowerCase().includes(textoBuscado)

        const coincideCategoria = categoriaSeleccionada === "todos" || producto.categoria === categoriaSeleccionada

        return coincideBusqueda && coincideCategoria

    })

    renderizarProductos(productosFiltrados)

}

function activarBotonesAgregar() {

    const botonesAgregar = document.querySelectorAll(".boton-agregar")

    botonesAgregar.forEach(boton => {

        boton.addEventListener("click", (event) => {

            const idProducto = parseInt(event.target.dataset.id)

            agregarAlCarrito(idProducto)

        })

    })

}

function agregarAlCarrito(idProducto) {

    const productoEncontrado = productos.find(producto => producto.id === idProducto)

    const productoEnCarrito = carrito.find(producto => producto.id === idProducto)

    if (productoEnCarrito) {

        productoEnCarrito.cantidad++

    } else {

        carrito.push({
            ...productoEncontrado,
            cantidad: 1
        })

    }

    renderizarCarrito()

    guardarCarrito()

    Toastify({
        text: "Producto agregado al pedido",
        duration: 2000,
        gravity: "top",
        position: "right",
        style: {
            background: "#f5b301",
            color: "black"
        }
    }).showToast()

}

function renderizarCarrito() {

    const carritoContainer = document.getElementById("carrito-container")

    carritoContainer.innerHTML = ""

    carrito.forEach(producto => {

        carritoContainer.innerHTML += `
        
            <div class="producto-carrito">

                <h4>${producto.nombre}</h4>

                <p>
                    ${producto.cantidad} ${producto.unidad}
                </p>

                <p>$${producto.precio * producto.cantidad}</p>

                <button 
                    class="boton-eliminar"
                    data-id="${producto.id}"
                >
                Eliminar

                </button>

            </div>

        `

    })

    calcularTotal()

    activarBotonesEliminar()

}

function activarBotonesEliminar() {

    const botonesEliminar = document.querySelectorAll(".boton-eliminar")

    botonesEliminar.forEach(boton => {

        boton.addEventListener("click", (event) => {

            const idProducto = parseInt(event.target.dataset.id)

            eliminarProducto(idProducto)

        })

    })

}

function eliminarProducto(idProducto) {

    carrito = carrito.filter(producto => producto.id !== idProducto)

    renderizarCarrito()

    guardarCarrito()

}

function calcularTotal() {

    const total = carrito.reduce((acumulador, producto) => {

        return acumulador + (producto.precio * producto.cantidad)

    }, 0)

    document.getElementById("total").textContent = total

}

function guardarCarrito() {

    localStorage.setItem("carrito", JSON.stringify(carrito))

}

function finalizarPedido(event) {

    event.preventDefault()

    if (carrito.length === 0) {

        Swal.fire({
            icon: "warning",
            title: "Carrito vacío",
            text: "Agregá productos antes de enviar el pedido",

            background: "#2c2c2c",
            color: "#ffffff",

            confirmButtonColor: "#f29c50"
        }) 

        return

    }

    const empresa = document.getElementById("empresa").value
    const contacto = document.getElementById("contacto").value
    const telefono = document.getElementById("telefono").value
    const email = document.getElementById("email").value

    const detalleProductos = carrito.map(producto => {

        return `- ${producto.nombre} | ${producto.cantidad} ${producto.unidad}`

    }).join("%0D%0A")

    const total = carrito.reduce((acumulador, producto) => {

        return acumulador + (producto.precio * producto.cantidad)

    }, 0)

    const mensaje = `
        Pedido Mayorista - Mazal Importaciones

        Empresa: ${empresa}
        Contacto: ${contacto}
        Teléfono: ${telefono}
        Email: ${email}

        Productos:
        ${detalleProductos}

        TOTAL: $${total}

    `

    Swal.fire({
        icon: "success",
        title: "¡Se generó el pedido!",
        text: "Se abrirá tu aplicación de mail para que lo envíes y empecemos a prepararlo cuanto antes",

        background: "#2c2c2c",
        color: "#ffffff",

        confirmButtonColor: "#f29c50"
    })

    const mailtoLink = `
        mailto:daliupeker@gmail.com
        ?subject=Nuevo Pedido Mayorista
        &body=${mensaje}
    `

    window.open(mailtoLink)

    carrito = []

    renderizarCarrito()

    guardarCarrito()

    formularioPedido.reset()

}

function reiniciarTemporizador() {

    clearTimeout(temporizadorInactividad)

    temporizadorInactividad = setTimeout(() => {

        Swal.fire({
            icon: "info",
            title: "¿Seguís ahí?",
            text: "Tu pedido sigue disponible para completar.",

            background: "#2c2c2c",
            color: "#ffffff",

            confirmButtonColor: "#f29c50" 
        })

    }, 300000)

}

reiniciarTemporizador()

customClass: {
    popup: "popup-personalizado"
}