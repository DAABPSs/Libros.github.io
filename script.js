// Referencias
const cursoForm = document.getElementById("curso-form");
const cursosContainer = document.getElementById("cursos-container");
const cursosCompletados = document.getElementById("cursos-completados");
const contadorCursos = document.getElementById("contador-cursos");
const buscador = document.getElementById("buscador");

// Cargar
let cursos = JSON.parse(localStorage.getItem("misLibros")) || [];

// Guardar
function guardarCursos() {
    localStorage.setItem("misLibros", JSON.stringify(cursos));
}

// Progreso
function calcularProgreso(t) {
    if (t.length === 0) return 0;
    return Math.round((t.filter(x => x.completada).length / t.length) * 100);
}

// Renderizar
function renderCursos() {
    cursosContainer.innerHTML = "";
    cursosCompletados.innerHTML = "";

    const texto = buscador.value.toLowerCase();
    let countCompletados = 0;

    cursos.forEach((curso, index) => {
        const progreso = calcularProgreso(curso.tareas);
        const completado = curso.completado === true;

        if (!curso.nombre.toLowerCase().includes(texto) &&
            !curso.categoria.toLowerCase().includes(texto)) return;

        const cursoDiv = document.createElement("div");
        cursoDiv.classList.add("curso");

        cursoDiv.innerHTML = `
            <div class="curso-header">
                <div>
                    <div class="curso-nombre">${index + 1}. ${curso.nombre}</div>
                    <div class="curso-categoria">${curso.categoria || ""}</div>
                </div>
                <div>
                    <button class="completado-btn" data-index="${index}">✔ Completado</button>
                    <button class="eliminar" data-index="${index}">❌</button>
                </div>
            </div>

            <div class="curso-fechas">
                ${curso.fechaInicio ? "Inicio: " + curso.fechaInicio : ""}
                ${curso.fechaInicio && curso.fechaFin ? " | " : ""}
                ${curso.fechaFin ? "Fin: " + curso.fechaFin : ""}
            </div>

            <div class="curso-editar-fecha">
                <input type="date" value="${curso.fechaFin || ""}">
                <button class="guardar-fecha" data-index="${index}">Guardar nueva fecha</button>
            </div>

            <ul class="tareas">
                ${
                    curso.tareas.map((t, i) =>
                        `<li class="tarea">
                            <input type="checkbox" ${t.completada ? "checked" : ""} data-curso="${index}" data-tarea="${i}">
                            <label>${t.nombre}</label>
                            <button class="eliminar-tarea" data-curso="${index}" data-tarea="${i}">🗑️</button>
                        </li>`
                    ).join("")
                }
            </ul>

            <div class="agregar-tarea">
                <input type="text" placeholder="Nuevo capítulo">
                <button class="add-tarea" data-index="${index}">Agregar</button>
            </div>

            <div class="progreso">Progreso: ${progreso}%</div>

            <div class="mover-botones">
                <button class="subir" data-index="${index}">↑</button>
                <button class="bajar" data-index="${index}">↓</button>
            </div>
        `;

        if (completado) {
            cursosCompletados.appendChild(cursoDiv);
            countCompletados++;
        } else {
            cursosContainer.appendChild(cursoDiv);
        }

        // ENTER agrega capítulo
        const inputTarea = cursoDiv.querySelector(".agregar-tarea input[type='text']");
        const botonAgregar = cursoDiv.querySelector(".add-tarea");

        inputTarea.addEventListener("keydown", e => {
            if (e.key === "Enter") {
                e.preventDefault();
                botonAgregar.click();
            }
        });
    });

    contadorCursos.textContent =
        `Total de libros: ${cursos.length} | Libros completados: ${countCompletados}`;
}

// Agregar libro
cursoForm.addEventListener("submit", e => {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const categoria = document.getElementById("categoria").value.trim();
    const fechaInicio = document.getElementById("fecha-inicio").value;
    const fechaFin = document.getElementById("fecha-fin").value;

    if (!nombre) return alert("El nombre del libro es obligatorio");

    cursos.push({
        nombre,
        categoria,
        fechaInicio,
        fechaFin,
        tareas: [],
        completado: false
    });

    guardarCursos();
    renderCursos();
    cursoForm.reset();
});

// Delegación
document.body.addEventListener("click", e => {
    const t = e.target;

    if (t.classList.contains("eliminar")) {
        cursos.splice(t.dataset.index, 1);
        guardarCursos();
        renderCursos();
        return;
    }

    if (t.classList.contains("add-tarea")) {
        const input = t.previousElementSibling;
        const nombre = input.value.trim();
        if (!nombre) return alert("El capítulo necesita nombre");
        const idx = t.dataset.index;
        cursos[idx].tareas.push({ nombre, completada: false });
        guardarCursos();
        renderCursos();
        return;
    }

    if (t.classList.contains("eliminar-tarea")) {
        cursos[t.dataset.curso].tareas.splice(t.dataset.tarea, 1);
        guardarCursos();
        renderCursos();
        return;
    }

    if (t.classList.contains("guardar-fecha")) {
        const idx = t.dataset.index;
        const nueva = t.previousElementSibling.value;
        cursos[idx].fechaFin = nueva;
        guardarCursos();
        renderCursos();
        return;
    }

    // Botón completado
    if (t.classList.contains("completado-btn")) {
        const idx = t.dataset.index;
        cursos[idx].completado = true;
        guardarCursos();
        renderCursos();
        return;
    }

    // Ordenar
    if (t.classList.contains("subir")) {
        const i = Number(t.dataset.index);
        if (i > 0) {
            [cursos[i - 1], cursos[i]] = [cursos[i], cursos[i - 1]];
            guardarCursos();
            renderCursos();
        }
    }

    if (t.classList.contains("bajar")) {
        const i = Number(t.dataset.index);
        if (i < cursos.length - 1) {
            [cursos[i + 1], cursos[i]] = [cursos[i], cursos[i + 1]];
            guardarCursos();
            renderCursos();
        }
    }
});

// Checkbox capítulo completado
document.body.addEventListener("change", e => {
    const t = e.target;
    if (t.type === "checkbox") {
        const curso = t.dataset.curso;
        const tarea = t.dataset.tarea;
        cursos[curso].tareas[tarea].completada = t.checked;
        guardarCursos();
        renderCursos();
    }
});

// Buscador
buscador.addEventListener("input", renderCursos);

// Exportar
document.getElementById("exportar-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(cursos, null, 2)], {
        type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mis-libros.json";
    a.click();
    URL.revokeObjectURL(url);
});

// Importar
document.getElementById("importar-input").addEventListener("change", e => {
    const archivo = e.target.files[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = function(ev) {
        try {
            cursos = JSON.parse(ev.target.result);
            guardarCursos();
            renderCursos();
            alert("Libros importados correctamente");
        } catch {
            alert("Archivo no válido");
        }
    };
    lector.readAsText(archivo);
});

// Inicio
renderCursos();
