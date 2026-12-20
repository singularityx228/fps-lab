let lastDisplayedFps = 0;
let fpsAnimationFrame = null;
let latestResultSnapshot = null;

function getPerformanceTier(fps, thresholds) {
    const [excellent, good, medium] = thresholds || [120, 60, 30];
    if (fps >= excellent) {
        return { cls: "excellent", label: "ULTRA AKICI" };
    }
    if (fps >= good) {
        return { cls: "good", label: "AKICI" };
    }
    if (fps >= medium) {
        return { cls: "medium", label: "OYNANABİLİR" };
    }
    return { cls: "low", label: "DÜŞÜK FPS" };
}

function animateNumber(element, targetValue) {
    if (!element) {
        return;
    }
    if (fpsAnimationFrame) {
        cancelAnimationFrame(fpsAnimationFrame);
        fpsAnimationFrame = null;
    }

    const startValue = lastDisplayedFps;
    const diff = targetValue - startValue;

    if (Math.abs(diff) < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        element.textContent = String(targetValue);
        lastDisplayedFps = targetValue;
        return;
    }

    const duration = 260;
    const startTime = performance.now();

    function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startValue + diff * eased);
        element.textContent = String(current);
        if (progress < 1) {
            fpsAnimationFrame = requestAnimationFrame(step);
        } else {
            lastDisplayedFps = targetValue;
            fpsAnimationFrame = null;
        }
    }

    fpsAnimationFrame = requestAnimationFrame(step);
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = value;
    }
}

function updateStatCardTier(valueEl, fps, thresholds) {
    if (!valueEl) {
        return;
    }
    valueEl.textContent = String(fps);
    const card = valueEl.closest(".stat-card");
    if (!card) {
        return;
    }
    card.classList.remove("excellent", "good", "medium", "low");
    card.classList.add(getPerformanceTier(fps, thresholds).cls);
}

function formatResolutionLabel(res) {
    const labels = {
        "1080": "1080p FHD",
        "1440": "1440p QHD",
        "1600": "1600p QHD+",
        "2160": "4K UHD"
    };
    return labels[res] || res;
}

function formatQualityLabel(q) {
    const labels = { low: "Low", medium: "Medium", high: "High", ultra: "Ultra" };
    return labels[q] || q;
}

function updateResults(result) {
    if (!result) {
        console.error("FPS sonucu oluşturulamadı.");
        return;
    }

    latestResultSnapshot = result;

    const mainTier = getPerformanceTier(result.averageFPS, [120, 60, 30]);
    const fpsValueEl = document.getElementById("fpsValue");
    if (fpsValueEl) {
        fpsValueEl.className = `fps-number ${mainTier.cls}`;
        animateNumber(fpsValueEl, result.averageFPS);
    }

    const mainFpsPanel = document.querySelector(".main-fps");
    if (mainFpsPanel) {
        mainFpsPanel.className = `main-fps ${mainTier.cls}`;
    }

    const tierBadge = document.getElementById("fpsTierBadge");
    if (tierBadge) {
        tierBadge.textContent = mainTier.label;
        tierBadge.className = `fps-tier-badge ${mainTier.cls}`;
    }

    // SVG performans yayı (0 - 240 FPS aralığı)
    const gaugeFill = document.getElementById("fpsGaugeFill");
    if (gaugeFill) {
        const arcLength = 251.33; // π * r (r=80)
        const ratio = Math.min(1, Math.max(0.03, result.averageFPS / 240));
        gaugeFill.style.strokeDashoffset = String(arcLength * (1 - ratio));
    }

    const fpsLabelEl = document.getElementById("fpsLabelText");
    if (fpsLabelEl) {
        fpsLabelEl.textContent = result.frameGeneration !== "off"
            ? `GÖRÜNEN FPS (FG ${result.frameGeneration.toUpperCase()})`
            : "ORTALAMA FPS";
    }

    setText("fpsRange", `${result.minimumFPS} – ${result.maximumFPS} FPS`);
    setText("resultGame", result.game);

    const specLine = [
        formatResolutionLabel(result.resolution),
        formatQualityLabel(result.quality),
        result.rt ? "RT Açık" : "RT Kapalı",
        result.upscaling !== "native" ? `Upscale: ${result.upscaling.toUpperCase()}` : "Native",
        `${result.ram} GB RAM`
    ].join(" · ");
    setText("resultSpecs", specLine);

    const statusBadge = document.getElementById("resultStatusBadge");
    if (statusBadge) {
        if (result.isBenchmark) {
            statusBadge.textContent = "VERIFIED BENCHMARK";
            statusBadge.className = "status status-verified";
        } else {
            statusBadge.textContent = "ESTIMATED MODEL";
            statusBadge.className = "status";
        }
    }

    // Alt istatistik kartları (base sınıfları koruyarak)
    updateStatCardTier(document.getElementById("lowFps"), result.onePercentLow, [60, 30, 15]);
    updateStatCardTier(document.getElementById("zeroLow"), result.zeroPointOneLow, [60, 30, 15]);
    updateStatCardTier(document.getElementById("renderFps"), result.renderedFPS, [120, 60, 30]);

    // Donanım & Darboğaz
    setText("gpuResult", result.gpu);
    setText("cpuResult", result.cpu);

    const bottleneckEl = document.getElementById("bottleneck");
    if (bottleneckEl) {
        bottleneckEl.textContent = result.bottleneck;
        bottleneckEl.className = `bottleneck-value ${result.bottleneckType}`;
    }

    setText("bottleneckNote", result.bottleneckNote);
    setText("gpuShareLabel", `GPU %${result.gpuShare}`);
    setText("cpuShareLabel", `CPU %${result.cpuShare}`);

    const gpuBar = document.getElementById("gpuShareBar");
    const cpuBar = document.getElementById("cpuShareBar");
    if (gpuBar) {
        gpuBar.style.width = `${result.gpuShare}%`;
    }
    if (cpuBar) {
        cpuBar.style.width = `${result.cpuShare}%`;
    }

    // Termal analiz
    const thermal = result.thermalAnalysis;
    if (thermal) {
        const overallMap = {
            EXCELLENT: { text: "MÜKEMMEL", color: "#34d399" },
            GOOD: { text: "İYİ", color: "#38bdf8" },
            ACCEPTABLE: { text: "KABUL EDİLEBİLİR", color: "#fbbf24" },
            CONCERNING: { text: "YÜKSEK", color: "#fb7185" }
        };
        const riskMap = {
            LOW: { text: "DÜŞÜK", color: "#34d399" },
            MODERATE: { text: "ORTA", color: "#fbbf24" },
            HIGH: { text: "YÜKSEK", color: "#fb7185" }
        };

        const cpuTempEl = document.getElementById("cpuTemperature");
        const gpuTempEl = document.getElementById("gpuTemperature");
        if (cpuTempEl) {
            cpuTempEl.textContent = `${thermal.cpuTemperature}°C`;
            cpuTempEl.style.color = thermal.cpuThermalColor;
        }
        if (gpuTempEl) {
            gpuTempEl.textContent = `${thermal.gpuTemperature}°C`;
            gpuTempEl.style.color = thermal.gpuThermalColor;
        }

        const cpuTempBar = document.getElementById("cpuTempBar");
        const gpuTempBar = document.getElementById("gpuTempBar");
        if (cpuTempBar) {
            cpuTempBar.style.width = `${Math.min(100, Math.round((thermal.cpuTemperature / 100) * 100))}%`;
            cpuTempBar.style.background = thermal.cpuThermalColor;
        }
        if (gpuTempBar) {
            gpuTempBar.style.width = `${Math.min(100, Math.round((thermal.gpuTemperature / 100) * 100))}%`;
            gpuTempBar.style.background = thermal.gpuThermalColor;
        }

        const cpuStatusBadge = document.getElementById("cpuThermalStatus");
        if (cpuStatusBadge) {
            cpuStatusBadge.textContent = thermal.cpuThermalStatus;
            cpuStatusBadge.style.color = thermal.cpuThermalColor;
            cpuStatusBadge.style.borderColor = `${thermal.cpuThermalColor}55`;
            cpuStatusBadge.style.backgroundColor = `${thermal.cpuThermalColor}1a`;
        }

        const gpuStatusBadge = document.getElementById("gpuThermalStatus");
        if (gpuStatusBadge) {
            gpuStatusBadge.textContent = thermal.gpuThermalStatus;
            gpuStatusBadge.style.color = thermal.gpuThermalColor;
            gpuStatusBadge.style.borderColor = `${thermal.gpuThermalColor}55`;
            gpuStatusBadge.style.backgroundColor = `${thermal.gpuThermalColor}1a`;
        }

        const overallEl = document.getElementById("thermalStatus");
        if (overallEl) {
            const ov = overallMap[thermal.overallThermalStatus] || overallMap.GOOD;
            overallEl.textContent = ov.text;
            overallEl.style.color = ov.color;
            overallEl.style.borderColor = `${ov.color}55`;
            overallEl.style.backgroundColor = `${ov.color}1a`;
        }

        const cpuRiskEl = document.getElementById("cpuThrottleRisk");
        if (cpuRiskEl) {
            const r = riskMap[thermal.cpuThrottleRisk] || riskMap.LOW;
            cpuRiskEl.textContent = r.text;
            cpuRiskEl.style.color = r.color;
        }

        const gpuRiskEl = document.getElementById("gpuThrottleRisk");
        if (gpuRiskEl) {
            const r = riskMap[thermal.gpuThrottleRisk] || riskMap.LOW;
            gpuRiskEl.textContent = r.text;
            gpuRiskEl.style.color = r.color;
        }
    }
}

function getLatestSummaryText() {
    const r = latestResultSnapshot;
    if (!r) {
        return "";
    }
    return [
        `FPS Lab Sonuç Özeti`,
        `Oyun: ${r.game}`,
        `Platform: ${r.platform}${r.platform === "Laptop" ? ` (GPU ${r.gpuWatt}W / CPU ${r.cpuWatt}W)` : ""}`,
        `GPU: ${r.gpu}`,
        `CPU: ${r.cpu}`,
        `RAM: ${r.ram} GB`,
        `Ayarlar: ${formatResolutionLabel(r.resolution)}, ${formatQualityLabel(r.quality)}, RT: ${r.rt ? "Açık" : "Kapalı"}, Upscaling: ${r.upscaling}, FG: ${r.frameGeneration}`,
        `Ortalama FPS: ${r.averageFPS} (${r.minimumFPS}-${r.maximumFPS}) | Render FPS: ${r.renderedFPS} | 1% Low: ${r.onePercentLow} | 0.1% Low: ${r.zeroPointOneLow}`,
        `Darboğaz: ${r.bottleneck} (${r.gpuShare}% GPU / ${r.cpuShare}% CPU)`,
        `Tahmini Sıcaklık: GPU ${r.thermalAnalysis.gpuTemperature}°C | CPU ${r.thermalAnalysis.cpuTemperature}°C`
    ].join("\n");
}
