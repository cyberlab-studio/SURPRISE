
const windowsContainer = document.getElementById("windows-container");
const taskbarApps = document.getElementById("taskbar-apps");

let windowCount = 10;
let noteCount = 0;

// ==========================================
// SISTEMA DE NOTAS GUARDADAS
// ==========================================

function getSavedNotes() {
    try {
        return JSON.parse(localStorage.getItem("pink-notes-list") || "[]");
    } catch {
        return [];
    }
}

function saveNotesList(notes) {
    localStorage.setItem("pink-notes-list", JSON.stringify(notes));
}

function getNextNoteId() {
    const notes = getSavedNotes();
    const highestId = notes.reduce(
        (highest, note) => Math.max(highest, Number(note.id) || 0),
        0
    );

    noteCount = Math.max(noteCount, highestId) + 1;
    return noteCount;
}

// ==========================================
// APLICACIONES
// ==========================================

const apps = {
    notes: {
        name: "Mis notas",
        content: ""
    },

    savedNotes: {
        name: "Notas guardadas",
        content: `
            <h2>Mis notas guardadas</h2>
            <div id="saved-notes-list"></div>
            <button id="new-note-button">+ Nueva nota</button>
        `
    },

    calendar: {
        name: "Calendario",
        content: `
            <div class="calendar-app">
                <div class="calendar-top">
                    <button id="calendar-prev">‹</button>
                    <h2 id="calendar-month"></h2>
                    <button id="calendar-next">›</button>
                </div>

                <div class="calendar-weekdays">
                    <div>Dom</div><div>Lun</div><div>Mar</div>
                    <div>Mié</div><div>Jue</div><div>Vie</div><div>Sáb</div>
                </div>

                <div id="calendar-days" class="calendar-days"></div>

                <div id="calendar-editor" class="calendar-editor">
                    <h3>Elegí un día ♡</h3>
                    <p>Tocá una fecha para escribir algo especial.</p>
                </div>
            </div>
        `
    },

    music: {
        name: "Music Player",
        content: `
            <div class="music-player">

                <div class="music-header">
                    <span>♫ PINK MUSIC PLAYER ♫</span>
                    <span class="music-status" id="music-status">● LISTO</span>
                </div>

                <div class="music-cover" id="music-cover">
                    <span>🎵</span>
                </div>

                <div class="music-info">
                    <h3 id="music-title">Elegí una canción</h3>
                    <p id="music-artist">Pink Desktop Playlist</p>
                </div>

                <audio id="music-audio" preload="metadata"></audio>

                <div class="music-progress">
                    <span id="music-current">0:00</span>

                    <input
                        type="range"
                        id="music-seek"
                        min="0"
                        max="100"
                        value="0"
                    >

                    <span id="music-duration">0:00</span>
                </div>

                <div class="music-controls">
                    <button id="music-prev" type="button">⏮</button>
                    <button id="music-play" type="button">▶</button>
                    <button id="music-next" type="button">⏭</button>
                </div>

                <div class="music-volume">
                    <span>🔊</span>
                    <input
                        type="range"
                        id="music-volume"
                        min="0"
                        max="1"
                        step="0.01"
                        value="0.7"
                    >
                </div>

                <button
                    id="music-toggle-playlist"
                    class="playlist-toggle"
                    type="button"
                >
                    ♡ Ver mi playlist
                </button>

                <div id="music-playlist-container" hidden>
                    <h3 class="playlist-title">♡ MI PLAYLIST ♡</h3>
                    <div id="music-playlist"></div>
                </div>

            </div>
        `
    },

    movies: {
        name: "Películas",
        content: `
            <div class="movie-player">
            <h2>Una película para vos</h2>
            <video controls>
                <source src="assets/videos/Los juegos del hambre.mp4" type="video/mp4">
            </video>
        </div>
        `
    },

    pomodoro: {
        name: "Pomodoro",
        content: `
            <h3 id="pomodoro-phase">Tiempo de concentración</h3>

            <select id="pomodoro-mode">
                <option value="25">25 min trabajo / 5 min descanso</option>
                <option value="50">50 min trabajo / 10 min descanso</option>
                <option value="90">90 min trabajo / 15 min descanso</option>
            </select>

            <h2 id="pomodoro-time">25:00</h2>

            <button id="pomodoro-start">Iniciar</button>
            <button id="pomodoro-reset">Reiniciar</button>
        `
    },

    letter: {
        name: "Un regalito...",
        content: `
            <h2>¡Sorpresa!</h2>
            <p>Acá va a estar tu carta especial.</p>
        `
    },

   projects: {
    name: "Proyectos",
    content: `
        <div class="projects-home">
            <div class="projects-heading">
                <div>
                    <h2>Mis proyectos ♡</h2>
                    <p>Tu espacio para estudiar, escribir y crear.</p>
                </div>
                <button id="new-project" class="project-new-button" type="button">
                    ＋ Nuevo documento
                </button>
            </div>
            <div id="projects-list" class="projects-list"></div>
        </div>
    `
    },
};

// ==========================================
// SISTEMA DE VENTANAS
// ==========================================

function focusWindow(windowElement) {
    if (!windowElement) return;

    windowCount++;
    windowElement.style.zIndex = windowCount;
    windowElement.classList.remove("minimized");
}

function createTaskbarButton(uniqueId, name, windowElement) {
    const taskButton = document.createElement("button");
    taskButton.className = "taskbar-app";
    taskButton.id = `task-${uniqueId}`;
    taskButton.textContent = name;

    taskbarApps.appendChild(taskButton);

    taskButton.addEventListener("click", () => {
        focusWindow(windowElement);
    });

    return taskButton;
}

function openApp(appId) {
    const app = apps[appId];

    if (!app || !windowsContainer || !taskbarApps) return;

    if (appId !== "notes") {
        const existing = document.getElementById(`window-${appId}`);

        if (existing) {
            focusWindow(existing);
            return;
        }
    }

    let uniqueId = appId;

    if (appId === "notes") {
        const id = getNextNoteId();
        uniqueId = `notes-${id}`;

        const notes = getSavedNotes();

        notes.push({
            id,
            title: `Mis notas ${id}`
        });

        saveNotesList(notes);
    }

    const windowElement = document.createElement("div");
    windowElement.className = "app-window";
    windowElement.id = `window-${uniqueId}`;

    const content = appId === "notes"
        ? `
            <label>Nombre de la nota</label>
            <input class="note-title" type="text">

            <textarea class="note-text"
                placeholder="Escribí tus ideas acá..."></textarea>

            <p class="save-status">Guardado automáticamente ♡</p>
        `
        : app.content;

    windowElement.innerHTML = `
        <header class="window-header">
            <span>${app.name}</span>

            <div class="window-controls">
                <button class="minimize-button" title="Minimizar">_</button>
                <button class="close-button" title="Cerrar">×</button>
            </div>
        </header>

        <div class="window-content">${content}</div>
    `;

    windowsContainer.appendChild(windowElement);

    const taskName = appId === "notes"
        ? `Mis notas ${uniqueId.replace("notes-", "")}`
        : app.name;

    const taskButton = createTaskbarButton(
        uniqueId,
        taskName,
        windowElement
    );

    windowElement.querySelector(".close-button").addEventListener("click", () => {
        if (appId === "music") {
            const audio = windowElement.querySelector("#music-audio");
            if (audio) audio.pause();
        }

        if (appId === "pomodoro") {
            if (windowElement._pomodoroInterval) {
                clearInterval(windowElement._pomodoroInterval);
            }
        }

        windowElement.remove();
        taskButton.remove();
    });

    windowElement.querySelector(".minimize-button").addEventListener("click", () => {
        windowElement.classList.add("minimized");
    });

    windowElement.addEventListener("mousedown", () => {
        focusWindow(windowElement);
    });

    // Inicializar cada aplicación

    if (appId === "notes") {
        setupNote(windowElement, uniqueId);
    }

    if (appId === "savedNotes") {
        setupSavedNotes(windowElement);
    }

    if (appId === "calendar") {
        setupCalendar(windowElement);
    }

    if (appId === "music") {
        setupMusic(windowElement);
    }

    if (appId === "pomodoro") {
        setupPomodoro(windowElement);
    }

    if (appId === "projects") {
        setupProjects(windowElement);
    }

    makeDraggable(windowElement);

    // Posición inicial

    if (appId === "music") {
        windowElement.style.left = "230px";
        windowElement.style.top = "45px";
    } else {
        windowElement.style.left = `${220 + (windowCount % 5) * 25}px`;
        windowElement.style.top = `${75 + (windowCount % 5) * 20}px`;
    }

    focusWindow(windowElement);
}

// ==========================================
// NOTAS
// ==========================================

function setupNote(windowElement, noteId) {
    const textarea = windowElement.querySelector(".note-text");
    const titleInput = windowElement.querySelector(".note-title");
    const status = windowElement.querySelector(".save-status");

    const numericId = Number(noteId.replace("notes-", ""));
    const storageKey = `pink-note-${numericId}`;

    const notes = getSavedNotes();
    const note = notes.find(item => Number(item.id) === numericId);

    if (!note) return;

    titleInput.value = note.title;
    textarea.value = localStorage.getItem(storageKey) || "";

    function updateTitle() {
        const updatedNotes = getSavedNotes();

        const current = updatedNotes.find(
            item => Number(item.id) === numericId
        );

        if (!current) return;

        const newTitle = titleInput.value.trim() || `Mis notas ${numericId}`;

        current.title = newTitle;
        saveNotesList(updatedNotes);

        windowElement.querySelector(".window-header span").textContent = newTitle;

        const taskButton = document.getElementById(`task-${noteId}`);

        if (taskButton) {
            taskButton.textContent = newTitle;
        }
    }

    titleInput.addEventListener("input", updateTitle);
    titleInput.addEventListener("blur", updateTitle);

    textarea.addEventListener("input", () => {
        localStorage.setItem(storageKey, textarea.value);
        status.textContent = "Guardado automáticamente ♡";
    });
}

function setupSavedNotes(windowElement) {
    const list = windowElement.querySelector("#saved-notes-list");

    function renderNotes() {
        list.innerHTML = "";

        const notes = getSavedNotes();

        if (notes.length === 0) {
            list.textContent = "Todavía no hay notas guardadas.";
            return;
        }

        notes.forEach(note => {
            const row = document.createElement("div");
            row.className = "saved-note-row";

            const openButton = document.createElement("button");
            openButton.textContent = `📝 ${note.title}`;

            openButton.addEventListener("click", () => {
                openExistingNote(note.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "🗑️ Eliminar";

            deleteButton.addEventListener("click", () => {
                if (!confirm(`¿Seguro que querés eliminar "${note.title}"?`)) {
                    return;
                }

                saveNotesList(
                    getSavedNotes().filter(
                        item => Number(item.id) !== Number(note.id)
                    )
                );

                localStorage.removeItem(`pink-note-${note.id}`);

                document.getElementById(`window-notes-${note.id}`)?.remove();
                document.getElementById(`task-notes-${note.id}`)?.remove();

                renderNotes();
            });

            row.append(openButton, deleteButton);
            list.appendChild(row);
        });
    }

    windowElement.querySelector("#new-note-button").addEventListener("click", () => {
        openApp("notes");
        renderNotes();
    });

    renderNotes();
}

function openExistingNote(id) {
    const noteId = `notes-${id}`;
    const existing = document.getElementById(`window-${noteId}`);

    if (existing) {
        focusWindow(existing);
        return;
    }

    const note = getSavedNotes().find(
        item => Number(item.id) === Number(id)
    );

    if (!note) return;

    const windowElement = document.createElement("div");
    windowElement.className = "app-window";
    windowElement.id = `window-${noteId}`;

    windowElement.innerHTML = `
        <header class="window-header">
            <span></span>

            <div class="window-controls">
                <button class="minimize-button">_</button>
                <button class="close-button">×</button>
            </div>
        </header>

        <div class="window-content">
            <label>Nombre de la nota</label>
            <input class="note-title" type="text">

            <textarea class="note-text"
                placeholder="Escribí tus ideas acá..."></textarea>

            <p class="save-status">Guardado automáticamente ♡</p>
        </div>
    `;

    windowsContainer.appendChild(windowElement);

    const taskButton = createTaskbarButton(
        noteId,
        note.title,
        windowElement
    );

    windowElement.querySelector(".close-button").addEventListener("click", () => {
        windowElement.remove();
        taskButton.remove();
    });

    windowElement.querySelector(".minimize-button").addEventListener("click", () => {
        windowElement.classList.add("minimized");
    });

    windowElement.addEventListener("mousedown", () => {
        focusWindow(windowElement);
    });

    setupNote(windowElement, noteId);
    makeDraggable(windowElement);
    focusWindow(windowElement);
}

// ==========================================
// PROYECTOS
// ==========================================

function getProjects() {
    try {
        return JSON.parse(localStorage.getItem("pink-projects") || "[]");
    } catch {
        return [];
    }
}

function saveProjects(projects) {
    localStorage.setItem("pink-projects", JSON.stringify(projects));
}

function setupProjects(windowElement) {
    const list = windowElement.querySelector("#projects-list");
    const newButton = windowElement.querySelector("#new-project");

    function renderProjects() {
        list.innerHTML = "";

        const projects = getProjects();

        if (projects.length === 0) {
            list.textContent = "Todavía no hay documentos.";
            return;
        }

        projects.forEach(project => {
            const button = document.createElement("button");
            button.textContent = `📄 ${project.title}`;

            button.addEventListener("click", () => {
                openProject(project.id);
            });

            list.appendChild(button);
        });
    }

    newButton.addEventListener("click", () => {
        const projects = getProjects();

        const newProject = {
            id: Date.now(),
            title: "Documento nuevo",
            content: ""
        };

        projects.push(newProject);
        saveProjects(projects);

        openProject(newProject.id);
        renderProjects();
    });

    renderProjects();
}

function openProject(id) {
    const existing = document.getElementById(`window-project-${id}`);

    if (existing) {
        focusWindow(existing);
        return;
    }

    const project = getProjects().find(
        item => String(item.id) === String(id)
    );

    if (!project) return;

    const windowElement = document.createElement("div");
    windowElement.className = "app-window";
    windowElement.id = `window-project-${id}`;

    windowElement.innerHTML = `
        <header class="window-header">
            <span></span>

            <div class="window-controls">
                <button class="minimize-button">_</button>
                <button class="close-button">×</button>
            </div>
        </header>

        <div class="window-content">
            <input class="project-title" type="text"
                placeholder="Nombre del documento">

            <textarea class="project-text"
                placeholder="Empezá a escribir..."></textarea>

            <p>Guardado automáticamente ♡</p>
        </div>
    `;

    windowsContainer.appendChild(windowElement);

    const taskButton = createTaskbarButton(
        `project-${id}`,
        project.title,
        windowElement
    );

    const titleInput = windowElement.querySelector(".project-title");
    const textarea = windowElement.querySelector(".project-text");

    titleInput.value = project.title;
    textarea.value = project.content;

    windowElement.querySelector(".window-header span").textContent =
        project.title;

    function updateProject() {
        const updatedProjects = getProjects();

        const current = updatedProjects.find(
            item => String(item.id) === String(id)
        );

        if (!current) return;

        current.title = titleInput.value.trim() || "Documento nuevo";
        current.content = textarea.value;

        saveProjects(updatedProjects);

        windowElement.querySelector(".window-header span").textContent =
            current.title;

        taskButton.textContent = current.title;
    }

    titleInput.addEventListener("input", updateProject);
    textarea.addEventListener("input", updateProject);

    windowElement.querySelector(".close-button").addEventListener("click", () => {
        windowElement.remove();
        taskButton.remove();
    });

    windowElement.querySelector(".minimize-button").addEventListener("click", () => {
        windowElement.classList.add("minimized");
    });

    windowElement.addEventListener("mousedown", () => {
        focusWindow(windowElement);
    });

    makeDraggable(windowElement);
    focusWindow(windowElement);
}

// ==========================================
// CALENDARIO
// ==========================================

const calendarStart = new Date(2026, 10, 1);
const calendarEnd = new Date(2027, 11, 31);

let calendarMonth = new Date(2026, 10, 1);
let selectedCalendarDate = null;

const calendarPalette = [
    { id: "pink", name: "Rosa", color: "#F4A6C8" },
    { id: "red", name: "Rojo", color: "#F08080" },
    { id: "orange", name: "Naranja", color: "#F6B26B" },
    { id: "yellow", name: "Amarillo", color: "#F9DC76" },
    { id: "green", name: "Verde", color: "#9BCB9B" },
    { id: "mint", name: "Menta", color: "#8EDBD0" },
    { id: "sky", name: "Celeste", color: "#91C9ED" },
    { id: "blue", name: "Azul", color: "#829CE8" },
    { id: "lilac", name: "Violeta clarito", color: "#B7A0E8" },
    { id: "violet", name: "Violeta", color: "#C69AD9" },
    { id: "gray", name: "Gris", color: "#B8B8C2" },
    { id: "brown", name: "Marrón", color: "#C49A78" }
];

function getCalendarCategories() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("pink-calendar-categories") || "{}"
        );

        return calendarPalette.map(category => ({
            ...category,
            name: saved[category.id] || category.name
        }));
    } catch {
        return calendarPalette.map(category => ({ ...category }));
    }
}

function saveCalendarCategories(categories) {
    const saved = {};

    categories.forEach(category => {
        saved[category.id] = category.name;
    });

    localStorage.setItem("pink-calendar-categories", JSON.stringify(saved));
}

function getCalendarEvents() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("pink-calendar-events") || "{}"
        );

        Object.keys(saved).forEach(key => {
            if (Array.isArray(saved[key])) {
                saved[key] = {
                    dayColor: "",
                    events: saved[key].map(text => ({
                        text: String(text),
                        color: "pink"
                    }))
                };
            } else {
                saved[key].events = (saved[key].events || []).map(event => {
                    if (typeof event === "string") {
                        return { text: event, color: "pink" };
                    }

                    return {
                        text: event.text || "",
                        color: event.color || "pink"
                    };
                });

                saved[key].dayColor = saved[key].dayColor || "";
            }
        });

        return saved;
    } catch {
        return {};
    }
}

function saveCalendarEvents(events) {
    localStorage.setItem("pink-calendar-events", JSON.stringify(events));
}

function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function setupCalendar(windowElement) {
    const monthTitle = windowElement.querySelector("#calendar-month");
    const daysContainer = windowElement.querySelector("#calendar-days");
    const editor = windowElement.querySelector("#calendar-editor");
    const prevButton = windowElement.querySelector("#calendar-prev");
    const nextButton = windowElement.querySelector("#calendar-next");

    function getCategory(id) {
        return getCalendarCategories().find(item => item.id === id)
            || calendarPalette[0];
    }

    function renderCalendar() {
        const year = calendarMonth.getFullYear();
        const month = calendarMonth.getMonth();

        monthTitle.textContent = calendarMonth.toLocaleDateString("es-AR", {
            month: "long",
            year: "numeric"
        });

        daysContainer.innerHTML = "";

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const allEvents = getCalendarEvents();

        for (let i = 0; i < 42; i++) {
            const dayNumber = i - firstDay + 1;
            const dayCell = document.createElement("button");

            dayCell.className = "calendar-day";

            if (dayNumber < 1 || dayNumber > daysInMonth) {
                dayCell.classList.add("calendar-empty");
                dayCell.disabled = true;
                daysContainer.appendChild(dayCell);
                continue;
            }

            const currentDate = new Date(year, month, dayNumber);
            const key = dateKey(currentDate);

            const dayData = allEvents[key] || {
                dayColor: "",
                events: []
            };

            if (key === dateKey(new Date())) {
                dayCell.classList.add("calendar-today");
            }

            if (selectedCalendarDate === key) {
                dayCell.classList.add("calendar-selected");
            }

            if (dayData.dayColor) {
                dayCell.style.backgroundColor =
                    getCategory(dayData.dayColor).color + "55";
            }

            const number = document.createElement("span");
            number.className = "calendar-day-number";
            number.textContent = dayNumber;

            dayCell.appendChild(number);

            dayData.events.slice(0, 2).forEach(event => {
                const preview = document.createElement("span");

                preview.className = "calendar-event-preview";
                preview.textContent = event.text;
                preview.style.backgroundColor = getCategory(event.color).color;

                dayCell.appendChild(preview);
            });

            if (dayData.events.length > 2) {
                const more = document.createElement("span");

                more.className = "calendar-more";
                more.textContent = `+${dayData.events.length - 2} más`;

                dayCell.appendChild(more);
            }

            dayCell.addEventListener("click", () => {
                selectedCalendarDate = key;
                renderCalendar();
                renderEditor(currentDate);
            });

            daysContainer.appendChild(dayCell);
        }

        prevButton.disabled =
            year === calendarStart.getFullYear() &&
            month === calendarStart.getMonth();

        nextButton.disabled =
            year === calendarEnd.getFullYear() &&
            month === calendarEnd.getMonth();
    }

    function renderEditor(date) {
        const key = dateKey(date);
        const allEvents = getCalendarEvents();

        if (!allEvents[key]) {
            allEvents[key] = {
                dayColor: "",
                events: []
            };
        }

        const dayData = allEvents[key];
        const categories = getCalendarCategories();

        editor.innerHTML = `
            <h3 class="calendar-editor-title"></h3>

            <div class="calendar-day-color">
                <label>Resaltar el día completo:</label>

                <select id="calendar-day-color">
                    <option value="">Sin resaltado</option>

                    ${categories.map(category => `
                        <option value="${category.id}">
                            ${category.name}
                        </option>
                    `).join("")}
                </select>
            </div>

            <hr>

            <h4>Mis eventos ♡</h4>
            <div id="calendar-event-list"></div>

            <button id="calendar-add-event">+ Agregar evento</button>

            <hr>

            <h4>Mis categorías de colores</h4>

            <p class="calendar-help">
                Cambiá los nombres para organizar tus actividades.
            </p>

            <div id="calendar-category-list"></div>

            <p class="calendar-save-status">
                Guardado automáticamente ♡
            </p>
        `;

        editor.querySelector(".calendar-editor-title").textContent =
            date.toLocaleDateString("es-AR", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });

        const dayColorSelect = editor.querySelector("#calendar-day-color");
        dayColorSelect.value = dayData.dayColor || "";

        dayColorSelect.addEventListener("change", () => {
            dayData.dayColor = dayColorSelect.value;
            saveCalendarEvents(allEvents);
            renderCalendar();
        });

        const eventList = editor.querySelector("#calendar-event-list");

        function renderEventList() {
            eventList.innerHTML = "";

            if (dayData.events.length === 0) {
                const empty = document.createElement("p");
                empty.textContent = "Todavía no hay eventos para este día.";
                eventList.appendChild(empty);
            }

            dayData.events.forEach((event, index) => {
                const row = document.createElement("div");
                row.className = "calendar-event-row";

                const input = document.createElement("input");
                input.type = "text";
                input.className = "calendar-event-input";
                input.placeholder = "Escribí tu evento...";
                input.value = event.text;

                const colorSelect = document.createElement("select");
                colorSelect.className = "calendar-event-color";

                categories.forEach(category => {
                    const option = document.createElement("option");
                    option.value = category.id;
                    option.textContent = category.name;
                    colorSelect.appendChild(option);
                });

                colorSelect.value = event.color || "pink";

                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.textContent = "×";
                deleteButton.className = "calendar-delete-event";

                input.addEventListener("input", () => {
                    event.text = input.value;
                    saveCalendarEvents(allEvents);
                    renderCalendar();
                });

                colorSelect.addEventListener("change", () => {
                    event.color = colorSelect.value;
                    saveCalendarEvents(allEvents);
                    renderCalendar();
                });

                deleteButton.addEventListener("click", () => {
                    dayData.events.splice(index, 1);

                    if (dayData.events.length === 0 && !dayData.dayColor) {
                        delete allEvents[key];
                    }

                    saveCalendarEvents(allEvents);
                    renderEditor(date);
                    renderCalendar();
                });

                row.append(input, colorSelect, deleteButton);
                eventList.appendChild(row);
            });
        }

        editor.querySelector("#calendar-add-event").addEventListener("click", () => {
            dayData.events.push({
                text: "",
                color: "pink"
            });

            saveCalendarEvents(allEvents);
            renderEditor(date);
            renderCalendar();

            editor.querySelectorAll(".calendar-event-input").at(-1)?.focus();
        });

        const categoryList = editor.querySelector("#calendar-category-list");

        function renderCategoryList() {
            categoryList.innerHTML = "";

            getCalendarCategories().forEach(category => {
                const row = document.createElement("div");
                row.className = "calendar-category-row";

                const swatch = document.createElement("span");
                swatch.className = "calendar-category-swatch";
                swatch.style.backgroundColor = category.color;

                const input = document.createElement("input");
                input.type = "text";
                input.value = category.name;
                input.maxLength = 24;

                input.addEventListener("change", () => {
                    const updated = getCalendarCategories();

                    const current = updated.find(
                        item => item.id === category.id
                    );

                    if (current) {
                        current.name = input.value.trim() || category.name;
                        saveCalendarCategories(updated);
                    }

                    renderEditor(date);
                });

                row.append(swatch, input);
                categoryList.appendChild(row);
            });
        }

        renderEventList();
        renderCategoryList();
    }

    prevButton.addEventListener("click", () => {
        const previous = new Date(
            calendarMonth.getFullYear(),
            calendarMonth.getMonth() - 1,
            1
        );

        if (previous >= calendarStart) {
            calendarMonth = previous;
            renderCalendar();
        }
    });

    nextButton.addEventListener("click", () => {
        const next = new Date(
            calendarMonth.getFullYear(),
            calendarMonth.getMonth() + 1,
            1
        );

        if (next <= calendarEnd) {
            calendarMonth = next;
            renderCalendar();
        }
    });

    renderCalendar();
}

// ==========================================
// PINK MUSIC PLAYER
// ==========================================

const musicSongs = [
    {
        title: "Dreamy Day",
        artist: "Pink Playlist",
        file: "assets/sounds/dreamy-day.mp3"
    },
    {
        title: "Sweet Memories",
        artist: "Pink Playlist",
        file: "assets/sounds/sweet-memories.mp3"
    },
    {
        title: "Lovely Afternoon",
        artist: "Pink Playlist",
        file: "assets/sounds/lovely-afternoon.mp3"
    }
];

function setupMusic(windowElement) {
    const audio = windowElement.querySelector("#music-audio");
    const playButton = windowElement.querySelector("#music-play");
    const prevButton = windowElement.querySelector("#music-prev");
    const nextButton = windowElement.querySelector("#music-next");
    const seek = windowElement.querySelector("#music-seek");
    const volume = windowElement.querySelector("#music-volume");

    const title = windowElement.querySelector("#music-title");
    const artist = windowElement.querySelector("#music-artist");
    const currentTime = windowElement.querySelector("#music-current");
    const duration = windowElement.querySelector("#music-duration");

    const playlist = windowElement.querySelector("#music-playlist");
    const playlistContainer = windowElement.querySelector("#music-playlist-container");
    const playlistToggle = windowElement.querySelector("#music-toggle-playlist");

    const status = windowElement.querySelector("#music-status");

    if (
        !audio || !playButton || !prevButton || !nextButton ||
        !seek || !volume || !title || !artist ||
        !currentTime || !duration || !playlist ||
        !playlistContainer || !playlistToggle
    ) {
        console.error("No se encontraron todos los elementos del reproductor.");
        return;
    }

    let currentSong = 0;
    let songLoaded = false;

    function formatTime(seconds) {
        if (!Number.isFinite(seconds)) return "0:00";

        const minutes = Math.floor(seconds / 60);
        const remaining = Math.floor(seconds % 60);

        return `${minutes}:${String(remaining).padStart(2, "0")}`;
    }

    function renderPlaylist() {
        playlist.innerHTML = "";

        musicSongs.forEach((song, index) => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "music-song";
            button.textContent = `♫ ${song.title} — ${song.artist}`;

            if (index === currentSong) {
                button.classList.add("active");
            }

            button.addEventListener("click", () => {
                loadSong(index, true);
            });

            playlist.appendChild(button);
        });
    }

    function loadSong(index, autoplay = false) {
        currentSong = (index + musicSongs.length) % musicSongs.length;

        const song = musicSongs[currentSong];

        audio.pause();
        audio.src = song.file;
        audio.load();

        songLoaded = true;

        title.textContent = song.title;
        artist.textContent = song.artist;

        seek.value = 0;
        currentTime.textContent = "0:00";
        duration.textContent = "0:00";

        status.textContent = "● CARGANDO";

        renderPlaylist();

        if (autoplay) {
            playSong();
        } else {
            playButton.textContent = "▶";
        }
    }

    function playSong() {
        if (!songLoaded) {
            loadSong(currentSong, false);
        }

        audio.play()
            .then(() => {
                status.textContent = "● REPRODUCIENDO";
            })
            .catch(error => {
                console.error("No se pudo reproducir la canción:", error);

                status.textContent = "● ARCHIVO NO DISPONIBLE";
                playButton.textContent = "▶";
            });
    }

    // Mostrar u ocultar playlist

    playlistToggle.addEventListener("click", () => {
        playlistContainer.hidden = !playlistContainer.hidden;

        playlistToggle.textContent = playlistContainer.hidden
            ? "♡ Ver mi playlist"
            : "♡ Ocultar playlist";
    });

    // Reproducir y pausar

    playButton.addEventListener("click", () => {
        if (audio.paused) {
            playSong();
        } else {
            audio.pause();
        }
    });

    // Canción anterior

    prevButton.addEventListener("click", () => {
        loadSong(currentSong - 1, true);
    });

    // Canción siguiente

    nextButton.addEventListener("click", () => {
        loadSong(currentSong + 1, true);
    });

    // Cambios de reproducción

    audio.addEventListener("play", () => {
        playButton.textContent = "Ⅱ";
        status.textContent = "● REPRODUCIENDO";
    });

    audio.addEventListener("pause", () => {
        playButton.textContent = "▶";

        if (audio.currentTime > 0) {
            status.textContent = "● EN PAUSA";
        }
    });

    // Progreso de la canción

    audio.addEventListener("timeupdate", () => {
        if (!Number.isFinite(audio.duration)) return;

        seek.value = (audio.currentTime / audio.duration) * 100;
        currentTime.textContent = formatTime(audio.currentTime);
    });

    audio.addEventListener("loadedmetadata", () => {
        duration.textContent = formatTime(audio.duration);
        status.textContent = "● LISTO";
    });

    // Pasar automáticamente a la siguiente canción

    audio.addEventListener("ended", () => {
        loadSong(currentSong + 1, true);
    });

    // Error al cargar un archivo

    audio.addEventListener("error", () => {
        status.textContent = "● NO SE ENCONTRÓ EL MP3";
        playButton.textContent = "▶";
        console.warn("No se pudo cargar el archivo:", audio.src);
    });

    // Adelantar o retroceder

    seek.addEventListener("input", () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime =
                (Number(seek.value) / 100) * audio.duration;
        }
    });

    // Volumen

    volume.addEventListener("input", () => {
        audio.volume = Number(volume.value);
    });

    audio.volume = Number(volume.value);

    // Preparar la primera canción sin reproducirla automáticamente

    loadSong(0, false);
}

// ==========================================
// MOVER VENTANAS
// ==========================================

function makeDraggable(windowElement) {
    const header = windowElement.querySelector(".window-header");

    if (!header) return;

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;

    header.addEventListener("mousedown", event => {
        if (event.target.closest("button")) return;

        dragging = true;

        startX = event.clientX;
        startY = event.clientY;

        const rect = windowElement.getBoundingClientRect();

        initialLeft = rect.left;
        initialTop = rect.top;

        windowElement.style.left = `${initialLeft}px`;
        windowElement.style.top = `${initialTop}px`;

        focusWindow(windowElement);
    });

    document.addEventListener("mousemove", event => {
        if (!dragging) return;

        const maxLeft = Math.max(0, window.innerWidth - 80);
        const maxTop = Math.max(0, window.innerHeight - 80);

        const newLeft = initialLeft + event.clientX - startX;
        const newTop = initialTop + event.clientY - startY;

        windowElement.style.left =
            `${Math.max(0, Math.min(newLeft, maxLeft))}px`;

        windowElement.style.top =
            `${Math.max(0, Math.min(newTop, maxTop))}px`;
    });

    document.addEventListener("mouseup", () => {
        dragging = false;
    });
}

// ==========================================
// POMODORO
// ==========================================

function setupPomodoro(windowElement) {
    const mode = windowElement.querySelector("#pomodoro-mode");
    const display = windowElement.querySelector("#pomodoro-time");
    const phase = windowElement.querySelector("#pomodoro-phase");
    const startButton = windowElement.querySelector("#pomodoro-start");
    const resetButton = windowElement.querySelector("#pomodoro-reset");

    let workMinutes = 25;
    let breakMinutes = 5;
    let seconds = workMinutes * 60;
    let isBreak = false;
    let interval = null;

    function showTime() {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        display.textContent =
            `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
    }

    function resetTimer() {
        clearInterval(interval);
        interval = null;

        workMinutes = Number(mode.value);
        breakMinutes = {
            25: 5,
            50: 10,
            90: 15
        }[workMinutes];

        isBreak = false;
        seconds = workMinutes * 60;

        phase.textContent = "Tiempo de concentración";
        startButton.textContent = "Iniciar";

        showTime();
    }

    mode.addEventListener("change", resetTimer);
    resetButton.addEventListener("click", resetTimer);

    startButton.addEventListener("click", () => {
        if (interval) {
            clearInterval(interval);
            interval = null;

            windowElement._pomodoroInterval = null;
            startButton.textContent = "Continuar";

            return;
        }

        startButton.textContent = "Pausar";

        interval = setInterval(() => {
            seconds--;
            showTime();

            if (seconds <= 0) {
                clearInterval(interval);
                interval = null;

                windowElement._pomodoroInterval = null;

                isBreak = !isBreak;

                if (isBreak) {
                    seconds = breakMinutes * 60;
                    phase.textContent = "¡Tiempo de descanso!";

                    alert("¡Terminó la concentración! Es hora de descansar 💗");
                } else {
                    seconds = workMinutes * 60;
                    phase.textContent = "Tiempo de concentración";

                    alert("¡Terminó el descanso! Cuando quieras, podés volver a concentrarte.");
                }

                startButton.textContent = "Iniciar";
                showTime();
            }
        }, 1000);

        windowElement._pomodoroInterval = interval;
    });

    resetTimer();
}

// ==========================================
// ICONOS DEL ESCRITORIO
// ==========================================

document.querySelectorAll(".desktop-icon").forEach(icon => {
    icon.addEventListener("click", () => {
        const appId = icon.dataset.app;

        if (!appId) {
            console.warn("Este icono no tiene definido data-app.");
            return;
        }

        openApp(appId);
    });
});

// ==========================================
// RELOJ
// ==========================================

function updateClock() {
    const clock = document.getElementById("clock");

    if (!clock) return;

    clock.textContent = new Date().toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

updateClock();
setInterval(updateClock, 1000);
