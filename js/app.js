function getConfiguration() {
    const val = (id, fallback) => {
        const el = document.getElementById(id);
        return el ? el.value : fallback;
    };

    return {
        platform: val("platform", "desktop"),
        game: val("game", "cyberpunk2077"),
        gpu: val("gpu", "rtx5070"),
        cpu: val("cpu", "r9_8945hx"),
        gpuWatt: val("gpu-watt", "100"),
        cpuWatt: val("cpu-watt", "45"),
        ram: Number(val("ram", "32")),
        ramType: val("ram-type", "ddr5_dual"),
        bgLoad: val("bg-load", "normal"),
        cooling: val("cooling", "tower"),
        refreshRate: val("refresh-rate", "144"),
        fpsCap: val("fps-cap", "unlimited"),
        resolution: val("resolution", "1440"),
        quality: val("quality", "high"),
        shadows: val("shadows", "high"),
        textures: val("textures", "high"),
        volumetrics: val("volumetrics", "high"),
        aa: val("aa", "taa"),
        crowd: val("crowd", "high"),
        fov: val("fov", "90"),
        rt: val("rt", "off"),
        upscaling: val("upscaler", "quality"),
        frameGeneration: val("fg", "off"),
        api: val("api", "dx12")
    };
}

function runCalculator() {
    const config = getConfiguration();
    const result = calculatePerformance(config);
    if (result) {
        updateResults(result);
    }
}

function flashButtonLabel(button, tempText, durationMs) {
    if (!button) return;
    const original = button.dataset.originalLabel || button.textContent;
    button.dataset.originalLabel = original;
    button.textContent = tempText;
    button.classList.add("is-copied");
    window.setTimeout(function () {
        button.textContent = original;
        button.classList.remove("is-copied");
    }, durationMs || 1800);
}

async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
}

function applyPresetToDetails(preset) {
    const map = {
        low: { shadows: "low", textures: "low", volumetrics: "low", aa: "off", crowd: "low" },
        medium: { shadows: "medium", textures: "medium", volumetrics: "medium", aa: "fxaa", crowd: "medium" },
        high: { shadows: "high", textures: "high", volumetrics: "high", aa: "taa", crowd: "high" },
        ultra: { shadows: "ultra", textures: "ultra", volumetrics: "ultra", aa: "taa", crowd: "ultra" }
    }[preset];
    if (!map) return;
    Object.keys(map).forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.value = map[id];
    });
}

document.addEventListener("DOMContentLoaded", function () {
    initializeFilters();

    const platformSelect = document.getElementById("platform");
    const laptopWattageGroup = document.getElementById("laptop-wattage-group");

    function syncPlatformVisibility() {
        if (laptopWattageGroup) {
            laptopWattageGroup.hidden = platformSelect.value !== "laptop";
        }
    }

    syncPlatformVisibility();

    const liveIds = [
        "platform", "game", "gpu", "cpu", "gpu-watt", "cpu-watt",
        "ram", "ram-type", "bg-load", "cooling", "refresh-rate", "fps-cap",
        "resolution", "quality", "shadows", "textures", "volumetrics",
        "aa", "crowd", "fov", "rt", "upscaler", "fg", "api"
    ];

    liveIds.forEach(function (id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("change", function () {
            if (id === "platform") {
                syncPlatformVisibility();
            } else if (id === "quality") {
                applyPresetToDetails(el.value);
            }
            runCalculator();
        });
    });

    const calculateButton = document.getElementById("calculateButton");
    if (calculateButton) {
        calculateButton.addEventListener("click", function () {
            runCalculator();
            const resultsPanel = document.getElementById("resultsPanel");
            if (resultsPanel && window.innerWidth <= 1040) {
                resultsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    const resetButton = document.getElementById("resetButton");
    if (resetButton) {
        resetButton.addEventListener("click", function () {
            const defaults = {
                platform: "desktop",
                ram: "32",
                "ram-type": "ddr5_dual",
                "bg-load": "normal",
                cooling: "tower",
                "refresh-rate": "144",
                "fps-cap": "unlimited",
                resolution: "1440",
                quality: "high",
                shadows: "high",
                textures: "high",
                volumetrics: "high",
                aa: "taa",
                crowd: "high",
                fov: "90",
                rt: "off",
                upscaler: "quality",
                fg: "off",
                api: "dx12"
            };
            Object.keys(defaults).forEach(function (id) {
                const el = document.getElementById(id);
                if (el) el.value = defaults[id];
            });
            initializeFilters();
            syncPlatformVisibility();
            runCalculator();
            flashButtonLabel(resetButton, "Sıfırlandı", 1400);
        });
    }

    const copyConfigButton = document.getElementById("copyConfigButton");
    if (copyConfigButton) {
        copyConfigButton.addEventListener("click", async function () {
            const text = typeof getLatestSummaryText === "function" ? getLatestSummaryText() : "";
            if (!text) return;
            try {
                await copyText(text);
                flashButtonLabel(copyConfigButton, "Kopyalandı ✓", 1800);
            } catch (err) {
                console.error("Kopyalama hatası:", err);
                flashButtonLabel(copyConfigButton, "Kopyalanamadı", 1800);
            }
        });
    }

    const copyPathButton = document.getElementById("copyPathButton");
    if (copyPathButton) {
        copyPathButton.addEventListener("click", async function () {
            const path = "C:\\FPSlab\\fps-lab-main (2)\\fps-lab-main\\out\\fps-lab-win32-x64";
            try {
                await copyText(path);
                flashButtonLabel(copyPathButton, "Kopyalandı ✓", 1800);
            } catch (err) {
                console.error("Yol kopyalama hatası:", err);
                flashButtonLabel(copyPathButton, "Kopyalanamadı", 1800);
            }
        });
    }

    runCalculator();
});
