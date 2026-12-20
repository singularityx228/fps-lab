let lastDisplayedFps = 0;
let fpsAnimationFrame = null;
let latestResultSnapshot = null;

function getPerformanceTier(fps, thresholds) {
    const [excellent, good, medium] = thresholds || [120, 60, 30];
    if (fps >= excellent) return { cls: "excellent", label: "ULTRA AKICI" };
    if (fps >= good) return { cls: "good", label: "AKICI" };
    if (fps >= medium) return { cls: "medium", label: "OYNANABİLİR" };
    return { cls: "low", label: "DÜŞÜK FPS" };
}

function animateNumber(element, targetValue) {
    if (!element) return;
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

    const duration = 240;
    const startTime = performance.now();

    function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = String(Math.round(startValue + diff * eased));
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
    if (el) el.textContent = value;
}

function updateStatCardTier(valueEl, fps, thresholds) {
    if (!valueEl) return;
    valueEl.textContent = String(fps);
    const card = valueEl.closest(".stat-card");
    if (!card) return;
    card.classList.remove("excellent", "good", "medium", "low");
    card.classList.add(getPerformanceTier(fps, thresholds).cls);
}

function formatQualityLabel(q) {
    return { low: "Low", medium: "Medium", high: "High", ultra: "Ultra" }[q] || q;
}

function formatRtLabel(rt) {
    return { off: "RT Kapalı", medium: "RT Orta", ultra: "RT Ultra", pathtracing: "Path Tracing" }[rt] || rt;
}

function formatUpscaleLabel(u) {
    return {
        native: "Native",
        dlaa: "DLAA",
        quality: "Quality",
        balanced: "Balanced",
        performance: "Performance",
        ultra_perf: "Ultra Perf"
    }[u] || u;
}

function updateResults(result) {
    if (!result) return;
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
        tierBadge.textContent = result.isCapped ? `LİMİTLİ (${result.averageFPS} FPS)` : mainTier.label;
        tierBadge.className = `fps-tier-badge ${mainTier.cls}`;
    }

    const gaugeFill = document.getElementById("fpsGaugeFill");
    if (gaugeFill) {
        const arcLength = 251.33;
        const maxScale = Math.max(240, result.refreshRate, result.averageFPS);
        const ratio = Math.min(1, Math.max(0.03, result.averageFPS / maxScale));
        gaugeFill.style.strokeDashoffset = String(arcLength * (1 - ratio));
    }

    setText("fpsLabelText", result.frameGeneration !== "off"
        ? `GÖRÜNEN FPS (FG ${result.frameGeneration.toUpperCase()})`
        : "ORTALAMA FPS");

    setText("fpsRange", `${result.minimumFPS} – ${result.maximumFPS} FPS`);
    setText("resultGame", result.game);

    const specLine = [
        result.resolutionLabel,
        formatQualityLabel(result.quality),
        result.rtSupported ? formatRtLabel(result.rt) : "RT Yok",
        formatUpscaleLabel(result.upscaling),
        `${result.ram} GB`,
        result.api.toUpperCase()
    ].join(" · ");
    setText("resultSpecs", specLine);

    const statusBadge = document.getElementById("resultStatusBadge");
    if (statusBadge) {
        if (result.isCapped) {
            statusBadge.textContent = "FPS CAP AKTİF";
            statusBadge.className = "status";
        } else if (result.isBenchmark) {
            statusBadge.textContent = "KALİBRE BENCHMARK";
            statusBadge.className = "status status-verified";
        } else {
            statusBadge.textContent = "FRAME-TIME v4";
            statusBadge.className = result.hzSaturated ? "status status-verified" : "status";
        }
    }

    const hzChip = document.getElementById("hzMatchBadge");
    if (hzChip) {
        hzChip.textContent = result.hzStatus;
        hzChip.className = result.hzSaturated ? "hz-chip is-ok" : "hz-chip";
    }

    // 4 Stat Cards
    updateStatCardTier(document.getElementById("lowFps"), result.onePercentLow, [60, 30, 15]);
    updateStatCardTier(document.getElementById("zeroLow"), result.zeroPointOneLow, [60, 30, 15]);
    updateStatCardTier(document.getElementById("renderFps"), result.renderedFPS, [120, 60, 30]);

    const latencyEl = document.getElementById("latencyMs");
    if (latencyEl) {
        latencyEl.textContent = `${result.totalLatencyMs}`;
        const card = latencyEl.closest(".stat-card");
        if (card) {
            card.classList.remove("excellent", "good", "medium", "low");
            if (result.totalLatencyMs <= 22) card.classList.add("excellent");
            else if (result.totalLatencyMs <= 38) card.classList.add("good");
            else if (result.totalLatencyMs <= 55) card.classList.add("medium");
            else card.classList.add("low");
        }
    }

    // Donanım, Frame-Time & Gerçek Kullanım
    setText("gpuResult", `${result.gpu} (${result.gpuVram} GB)`);
    setText("cpuResult", result.cpu);

    const bottleneckEl = document.getElementById("bottleneck");
    if (bottleneckEl) {
        bottleneckEl.textContent = result.bottleneck;
        bottleneckEl.className = `bottleneck-value ${result.bottleneckType}`;
    }

    setText("bottleneckNote", result.bottleneckNote);
    setText("gpuShareLabel", `GPU Kullanım %${result.gpuUtil} · ${result.gpuTimeMs} ms`);
    setText("cpuShareLabel", `CPU Kullanım %${result.cpuUtil} · ${result.cpuTimeMs} ms`);

    const gpuBar = document.getElementById("gpuShareBar");
    const cpuBar = document.getElementById("cpuShareBar");
    if (gpuBar) gpuBar.style.width = `${result.gpuUtil}%`;
    if (cpuBar) cpuBar.style.width = `${result.cpuUtil}%`;

    // VRAM Barı
    const vramText = document.getElementById("vramUsageText");
    const vramBadge = document.getElementById("vramBadge");
    const vramBar = document.getElementById("vramUsageBar");
    const vramRatio = Math.min(100, Math.round((result.estimatedVram / Math.max(1, result.gpuVram)) * 100));

    if (vramText) {
        vramText.textContent = `${result.estimatedVram} GB / ${result.gpuVram} GB`;
    }
    if (vramBar) {
        vramBar.style.width = `${vramRatio}%`;
        vramBar.style.background =
            result.vramStatus === "critical" ? "#fb7185" :
            result.vramStatus === "warning" ? "#fb923c" :
            result.vramStatus === "tight" ? "#fbbf24" : "#34d399";
    }
    if (vramBadge) {
        if (result.vramStatus === "critical") {
            vramBadge.textContent = `TAŞMA (+${result.vramOverflowGb} GB)`;
            vramBadge.className = "vram-badge is-bad";
        } else if (result.vramStatus === "warning") {
            vramBadge.textContent = `SINIR AŞILDI (+${result.vramOverflowGb} GB)`;
            vramBadge.className = "vram-badge is-warn";
        } else if (result.vramStatus === "tight") {
            vramBadge.textContent = "SINIRA YAKIN";
            vramBadge.className = "vram-badge is-tight";
        } else {
            vramBadge.textContent = "YETERLİ";
            vramBadge.className = "vram-badge is-ok";
        }
    }

    // Termal Analiz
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
            cpuTempBar.style.width = `${Math.min(100, thermal.cpuTemperature)}%`;
            cpuTempBar.style.background = thermal.cpuThermalColor;
        }
        if (gpuTempBar) {
            gpuTempBar.style.width = `${Math.min(100, thermal.gpuTemperature)}%`;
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

    // Canlı Ekran Kartı Karşılaştırma Grafiği
    renderGpuComparison(result);
}

function renderGpuComparison(result) {
    const container = document.getElementById("gpuCompareList");
    if (!container || typeof calculatePerformance !== "function" || typeof getConfiguration !== "function") {
        return;
    }

    const baseConfig = getConfiguration();
    const refIds = ["gtx1660_super", "rtx4060", "rtx3070", "rtx5070", "rx9070xt", "rtx4090", "rtx5090"];
    const ids = refIds.includes(result.gpuId) ? refIds : [result.gpuId, ...refIds.slice(0, 6)];

    const entries = ids.map(id => {
        const sim = calculatePerformance({ ...baseConfig, gpu: id });
        return sim ? { id, name: sim.gpu.replace("NVIDIA GeForce ", "").replace("AMD Radeon ", "").replace("Intel ", ""), fps: sim.averageFPS, active: id === result.gpuId } : null;
    }).filter(Boolean).sort((a, b) => b.fps - a.fps);

    const maxFps = Math.max(1, ...entries.map(e => e.fps));
    container.innerHTML = "";

    entries.forEach(entry => {
        const row = document.createElement("button");
        row.type = "button";
        row.className = entry.active ? "compare-row is-active" : "compare-row";
        row.title = `${entry.name} ile hesapla`;

        const label = document.createElement("span");
        label.className = "compare-label";
        label.textContent = entry.name;

        const track = document.createElement("span");
        track.className = "compare-track";

        const fill = document.createElement("span");
        fill.className = "compare-fill";
        fill.style.width = `${Math.max(6, Math.round((entry.fps / maxFps) * 100))}%`;
        track.appendChild(fill);

        const value = document.createElement("span");
        value.className = "compare-fps";
        value.textContent = `${entry.fps}`;

        row.appendChild(label);
        row.appendChild(track);
        row.appendChild(value);

        row.addEventListener("click", function () {
            const gpuSelect = document.getElementById("gpu");
            if (gpuSelect) {
                gpuSelect.value = entry.id;
                runCalculator();
            }
        });

        container.appendChild(row);
    });
}

function getLatestSummaryText() {
    const r = latestResultSnapshot;
    if (!r) return "";
    return [
        `FPS Lab v3.0 Performans Özeti`,
        `Oyun: ${r.game} (${r.resolutionLabel}, ${formatQualityLabel(r.quality)}, ${formatRtLabel(r.rt)}, Upscale: ${formatUpscaleLabel(r.upscaling)}, FG: ${r.frameGeneration}, ${r.api.toUpperCase()})`,
        `Platform: ${r.platform}${r.platform === "Laptop" ? ` (GPU ${r.gpuWatt}W / CPU ${r.cpuWatt}W)` : ""}`,
        `GPU: ${r.gpu} (${r.gpuVram} GB) | Kullanım: %${r.gpuUtil} (${r.gpuTimeMs} ms)`,
        `CPU: ${r.cpu} | Kullanım: %${r.cpuUtil} (${r.cpuTimeMs} ms)`,
        `RAM: ${r.ram} GB`,
        `FPS: ${r.averageFPS} Ort (${r.minimumFPS}-${r.maximumFPS}) | Render: ${r.renderedFPS} | 1% Low: ${r.onePercentLow} | 0.1% Low: ${r.zeroPointOneLow}`,
        `Gecikme: ~${r.totalLatencyMs} ms | VRAM: ${r.estimatedVram} / ${r.gpuVram} GB`,
        `Darboğaz: ${r.bottleneck} | Monitör: ${r.hzStatus}`,
        `Tahmini Sıcaklık: GPU ${r.thermalAnalysis.gpuTemperature}°C | CPU ${r.thermalAnalysis.cpuTemperature}°C`
    ].join("\n");
}
