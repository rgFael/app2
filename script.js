// Arrays de entrenadores
let hotel1 = JSON.parse(localStorage.getItem("hotel1")) || [];
let hotel2 = JSON.parse(localStorage.getItem("hotel2")) || [];

// Elementos del DOM
const nombreInput = document.getElementById("nombre");
const mediaInput = document.getElementById("media");
const imagenInput = document.getElementById("imagen");
const hotelSelect = document.getElementById("hotel");
const agregarBtn = document.getElementById("agregar-btn");
const listaHotel1 = document.getElementById("lista-hotel1");
const listaHotel2 = document.getElementById("lista-hotel2");
const iniciarBtn = document.getElementById("iniciar-btn");
const resultadoBtn = document.getElementById("resultado-btn");
const minutoDisplay = document.getElementById("minuto");
const eventoDisplay = document.getElementById("evento");
const resumenDisplay = document.getElementById("resumen");
const ganadorDisplay = document.getElementById("ganador");
const mediaHotel1 = document.getElementById("media-hotel1");
const mediaHotel2 = document.getElementById("media-hotel2");
const totalHotel1 = document.getElementById("total-hotel1");
const totalHotel2 = document.getElementById("total-hotel2");// Función para actualizar listas y media general/total
function actualizarLista() {
    function actualizarListaHotel(listaElem, hotel, mediaElem, totalElem) {
        // Ordenar por media descendente, luego por nombre
        hotel.sort((a, b) => b.media - a.media || a.nombre.localeCompare(b.nombre));

        listaElem.innerHTML = "";
        hotel.forEach((e, idx) => {
            const li = document.createElement("li");
            const spanText = document.createElement("span");
            spanText.textContent = `${e.nombre} (Media: ${e.media})`;

            if (e.imagen) {
                const img = document.createElement("img");
                img.src = e.imagen;
                li.appendChild(img);
            }
            li.appendChild(spanText);

            // Asignar clases según ranking
            if (idx === 0) li.classList.add("capitan");
            else if (idx >= 1 && idx <= 3) li.classList.add("mejor");
            else if (idx >= 4 && idx <= 6) li.classList.add("normal");
            else li.classList.add("peor");

            // Botones acciones
            const acciones = document.createElement("div");
            acciones.classList.add("acciones");

            const editarBtn = document.createElement("button");
            editarBtn.textContent = "Editar";
            editarBtn.addEventListener("click", () => editarJugador(hotel, idx));
            acciones.appendChild(editarBtn);

            const eliminarBtn = document.createElement("button");
            eliminarBtn.textContent = "Eliminar";
            eliminarBtn.addEventListener("click", () => eliminarJugador(hotel, idx));
            acciones.appendChild(eliminarBtn);

            li.appendChild(acciones);
            listaElem.appendChild(li);
        });

        // Media general y total
        let mediaTotal = hotel.reduce((acc, e) => acc + e.media, 0);
        let mediaPromedio = hotel.length > 0 ? (mediaTotal / hotel.length).toFixed(1) : 0;
        mediaElem.textContent = mediaPromedio;
        totalElem.textContent = mediaTotal;
    }

    actualizarListaHotel(listaHotel1, hotel1, mediaHotel1, totalHotel1);
    actualizarListaHotel(listaHotel2, hotel2, mediaHotel2, totalHotel2);

    iniciarBtn.disabled = !(hotel1.length === 8 && hotel2.length === 8);
    resultadoBtn.disabled = !(hotel1.length === 8 && hotel2.length === 8);

    guardarLocalStorage();
}

// Guardar en localStorage
function guardarLocalStorage() {
    localStorage.setItem("hotel1", JSON.stringify(hotel1));
    localStorage.setItem("hotel2", JSON.stringify(hotel2));
}// Agregar entrenador
agregarBtn.addEventListener("click", () => {
    const nombre = nombreInput.value.trim();
    const media = parseInt(mediaInput.value);

    if (!nombre || isNaN(media) || media < 1 || media > 100) {
        alert("Introduce nombre y media válida (1-100)");
        return;
    }

    const file = imagenInput.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            agregarJugador(nombre, media, e.target.result);
        }
        reader.readAsDataURL(file);
    } else {
        agregarJugador(nombre, media, null);
    }
});

function agregarJugador(nombre, media, imagen) {
    const jugador = { nombre, media, goles: [], imagen };
    if (hotelSelect.value === "1") {
        if (hotel1.length >= 8) return alert("Hotel #1 ya tiene 8 entrenadores");
        hotel1.push(jugador);
    } else {
        if (hotel2.length >= 8) return alert("Hotel #2 ya tiene 8 entrenadores");
        hotel2.push(jugador);
    }
    nombreInput.value = "";
    mediaInput.value = "";
    imagenInput.value = "";
    actualizarLista();
}

// Editar jugador
function editarJugador(hotel, idx) {
    const jugador = hotel[idx];
    const nuevoNombre = prompt("Nuevo nombre:", jugador.nombre);
    if (nuevoNombre) jugador.nombre = nuevoNombre;

    const nuevaMedia = prompt("Nueva media (1-100):", jugador.media);
    if (nuevaMedia && !isNaN(nuevaMedia) && nuevaMedia >= 1 && nuevaMedia <= 100) {
        jugador.media = parseInt(nuevaMedia);
    }

    const cambiarImagen = confirm("¿Deseas cambiar la imagen?");
    if (cambiarImagen) {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.onchange = () => {
            const file = input.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    jugador.imagen = e.target.result;
                    actualizarLista();
                }
                reader.readAsDataURL(file);
            }
        }
        input.click();
    } 

    actualizarLista();
}

// Eliminar jugador
function eliminarJugador(hotel, idx) {
    if (confirm("¿Eliminar este jugador?")) {
        hotel.splice(idx, 1);
        actualizarLista();
    }
}// Función para calcular media total
function calcularMediaTotal(hotel) {
    return hotel.reduce((sum, e) => sum + e.media, 0);
}

// Elegir anotador basado en media
function elegirAnotador(hotel) {
    let totalMedia = calcularMediaTotal(hotel);
    let rand = Math.random() * totalMedia;
    for (let e of hotel) {
        rand -= e.media;
        if (rand <= 0) return e;
    }
    return hotel[hotel.length - 1];
}

// Simulación de partido
function simularPartido(directo = false) {
    hotel1.forEach(e => e.goles = []);
    hotel2.forEach(e => e.goles = []);
    resumenDisplay.innerHTML = "";
    ganadorDisplay.innerHTML = "";
    eventoDisplay.innerHTML = "";
    minutoDisplay.textContent = "0'";

    let minuto = 1;
    const mediaTotal1 = calcularMediaTotal(hotel1);
    const mediaTotal2 = calcularMediaTotal(hotel2);
    const totalMedias = mediaTotal1 + mediaTotal2;

    let marcadorH1 = 0;
    let marcadorH2 = 0;

    function minutoSim() {
        minutoDisplay.textContent = `${minuto}'`;
        let p = null;

        if (minuto === 45) {
            p = document.createElement("p");
            p.textContent = `${minuto}' - ¡Medio tiempo! ${marcadorH1}-${marcadorH2}`;
            p.classList.add("medio-tiempo");
            eventoDisplay.appendChild(p);
        } else if (minuto === 90) {
            p = document.createElement("p");
            p.textContent = `${minuto}' - ¡Final del partido! ${marcadorH1}-${marcadorH2}`;
            p.classList.add("final-partido");
            eventoDisplay.appendChild(p);
        } else if (Math.random() > 0.8) { // ~20% chance de punto
            const probH1 = mediaTotal1 / totalMedias;
            let anotador, clase;
            if (Math.random() < probH1) {
                anotador = elegirAnotador(hotel1);
                clase = "gol-h1";
                marcadorH1++;
            } else {
                anotador = elegirAnotador(hotel2);
                clase = "gol-h2";
                marcadorH2++;
            }
            anotador.goles.push(minuto);
            p = document.createElement("p");
            p.textContent = `${minuto}' - ${anotador.nombre} sumó un punto ${marcadorH1}-${marcadorH2}`;
            p.classList.add(clase);
            eventoDisplay.appendChild(p);
        }

        if (p) eventoDisplay.scrollTop = eventoDisplay.scrollHeight;

        minuto++;
        if (minuto <= 90) {
            if (!directo) setTimeout(minutoSim, 500);
        } else {
            mostrarResumen(marcadorH1, marcadorH2);
        }
    }

    if (directo) {
        for (let m = 1; m <= 90; m++) {
            minuto = m;
            if (minuto === 45 || minuto === 90) {
                let p = document.createElement("p");
                p.textContent = `${minuto}' - ${minuto===45 ? '¡Medio tiempo!' : '¡Final del partido!'} ${marcadorH1}-${marcadorH2}`;
                p.classList.add(minuto===45 ? "medio-tiempo" : "final-partido");
                eventoDisplay.appendChild(p);
            } else if (Math.random() > 0.8) {
                const probH1 = mediaTotal1 / totalMedias;
                let anotador, clase;
                if (Math.random() < probH1) {
                    anotador = elegirAnotador(hotel1);
                    clase = "gol-h1";
                    marcadorH1++;
                } else {
                    anotador = elegirAnotador(hotel2);
                    clase = "gol-h2";
                    marcadorH2++;
                }
                anotador.goles.push(minuto);
                let p = document.createElement("p");
                p.textContent = `${minuto}' - ${anotador.nombre} sumó un punto ${marcadorH1}-${marcadorH2}`;
                p.classList.add(clase);
                eventoDisplay.appendChild(p);
            }
        }
        mostrarResumen(marcadorH1, marcadorH2);
    } else {
        minutoSim();
    }
}

// Mostrar resumen final
function mostrarResumen(marcadorH1, marcadorH2) {
    resumenDisplay.innerHTML = "<h3>Resumen del partido</h3>";

    resumenDisplay.innerHTML += `<strong>Hotel #1:</strong> ${marcadorH1}<br>`;
    hotel1.forEach(e => {
        if (e.goles.length > 0) {
            resumenDisplay.innerHTML += `${e.nombre} ${e.goles.join("' ")}'<br>`;
        }
    });

    resumenDisplay.innerHTML += `<br><strong>Hotel #2:</strong> ${marcadorH2}<br>`;
    hotel2.forEach(e => {
        if (e.goles.length > 0) {
            resumenDisplay.innerHTML += `${e.nombre} ${e.goles.join("' ")}'<br>`;
        }
    });

    if (marcadorH1 > marcadorH2) {
        ganadorDisplay.textContent = "¡Ganador: Hotel #1!";
        ganadorDisplay.style.color = "#4CAF50";
    } else if (marcadorH2 > marcadorH1) {
        ganadorDisplay.textContent = "¡Ganador: Hotel #2!";
        ganadorDisplay.style.color = "#2196F3";
    } else {
        ganadorDisplay.textContent = "¡Empate!";
        ganadorDisplay.style.color = "#FFC107";
    }
}

// Botones de simulación
iniciarBtn.addEventListener("click", () => simularPartido(false));
resultadoBtn.addEventListener("click", () => simularPartido(true));