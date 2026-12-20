function populateSelect(elementId, database) {
    const select = document.getElementById(elementId);
    if (!select) {
        console.error(`Element bulunamadı: ${elementId}`);
        return;
    }

    select.innerHTML = "";
    const fragment = document.createDocumentFragment();

    database.forEach(item => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.name;
        fragment.appendChild(option);
    });

    select.appendChild(fragment);
}

function setDefaultSelectValue(elementId, value) {
    const select = document.getElementById(elementId);
    if (!select) {
        return;
    }
    if (Array.from(select.options).some(opt => opt.value === value)) {
        select.value = value;
    }
}

function updateDatabaseStats() {
    const gpuCountEl = document.getElementById("stat-gpu-count");
    const cpuCountEl = document.getElementById("stat-cpu-count");
    const gameCountEl = document.getElementById("stat-game-count");

    if (gpuCountEl && typeof GPU_DATABASE !== "undefined") {
        gpuCountEl.textContent = String(GPU_DATABASE.length);
    }
    if (cpuCountEl && typeof CPU_DATABASE !== "undefined") {
        cpuCountEl.textContent = String(CPU_DATABASE.length);
    }
    if (gameCountEl && typeof GAME_DATABASE !== "undefined") {
        gameCountEl.textContent = String(GAME_DATABASE.length);
    }
    const benchCountEl = document.getElementById("stat-bench-count");
    if (benchCountEl) {
        if (typeof BENCHMARK_COUNT === "number") {
            benchCountEl.textContent = BENCHMARK_COUNT.toLocaleString("tr-TR");
        } else if (typeof BENCHMARK_DATABASE !== "undefined") {
            benchCountEl.textContent = String(BENCHMARK_DATABASE.length);
        }
    }
}

function initializeFilters() {
    populateSelect("game", GAME_DATABASE);
    populateSelect("gpu", GPU_DATABASE);
    populateSelect("cpu", CPU_DATABASE);

    setDefaultSelectValue("game", "cyberpunk2077");
    setDefaultSelectValue("gpu", "rtx5070");
    setDefaultSelectValue("cpu", "r9_8945hx");

    setDefaultSelectValue("gpu-watt", "100");
    setDefaultSelectValue("cpu-watt", "45");

    updateDatabaseStats();
}
