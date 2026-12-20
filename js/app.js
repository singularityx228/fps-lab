function getConfiguration() {
    return {
        platform: document.getElementById("platform").value,
        game: document.getElementById("game").value,
        gpu: document.getElementById("gpu").value,
        cpu: document.getElementById("cpu").value,
        gpuWatt: document.getElementById("gpu-watt").value,
        cpuWatt: document.getElementById("cpu-watt").value,
        ram: Number(document.getElementById("ram").value),
        resolution: document.getElementById("resolution").value,
        quality: document.getElementById("quality").value,
        rt: document.getElementById("rt").value === "on",
        upscaling: document.getElementById("upscaler").value,
        frameGeneration: document.getElementById("fg").value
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
    if (!button) {
        return;
    }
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

    // Tüm seçim alanlarında anlık canlı hesaplama
    const liveIds = [
        "platform",
        "game",
        "gpu",
        "cpu",
        "gpu-watt",
        "cpu-watt",
        "ram",
        "resolution",
        "quality",
        "rt",
        "upscaler",
        "fg"
    ];

    liveIds.forEach(function (id) {
        const el = document.getElementById(id);
        if (!el) {
            return;
        }
        el.addEventListener("change", function () {
            if (id === "platform") {
                syncPlatformVisibility();
            }
            runCalculator();
        });
    });

    const calculateButton = document.getElementById("calculateButton");
    if (calculateButton) {
        calculateButton.addEventListener("click", function () {
            runCalculator();
            const resultsPanel = document.getElementById("resultsPanel");
            if (resultsPanel && window.innerWidth <= 980) {
                resultsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    const resetButton = document.getElementById("resetButton");
    if (resetButton) {
        resetButton.addEventListener("click", function () {
            document.getElementById("platform").value = "desktop";
            document.getElementById("ram").value = "32";
            document.getElementById("resolution").value = "1440";
            document.getElementById("quality").value = "high";
            document.getElementById("rt").value = "off";
            document.getElementById("upscaler").value = "quality";
            document.getElementById("fg").value = "off";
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
            if (!text) {
                return;
            }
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

    // Sayfa yüklendiğinde ilk hesaplama
    runCalculator();
});
