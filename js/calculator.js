/* =========================
   FPS LAB v3.0 — REALISTIC FRAME-TIME ENGINE
   tTotal = max(tGPU, tCPU) + overlap * min(tGPU, tCPU)
========================= */

function calculateTemperatures(config, gpu, cpu, game, isLaptop, gpuWatt, cpuWatt, gpuUtil, cpuUtil) {
    const coolingProfiles = {
        stock: { factor: 0.92, label: "Standart Hava" },
        tower: { factor: 1.15, label: "Kule Tipi Hava" },
        aio: { factor: 1.32, label: "240/360mm Sıvı" },
        laptop_pad: { factor: 1.02, label: "Laptop Standı" },
        hot_room: { factor: 0.78, label: "Sıcak Ortam" }
    };

    const basePlatformCooling = isLaptop ? 0.78 : 1.12;
    const cooling = coolingProfiles[config.cooling] || (isLaptop ? coolingProfiles.stock : coolingProfiles.tower);
    const totalCooling = basePlatformCooling * cooling.factor;

    const effectiveCpuPower = isLaptop ? cpuWatt : (cpu.tdp || 75);
    const effectiveGpuPower = isLaptop ? gpuWatt : (gpu.tdp || 200);

    const cpuPowerLoad = effectiveCpuPower * (0.45 + 0.55 * (cpuUtil / 100));
    const gpuPowerLoad = effectiveGpuPower * (0.35 + 0.65 * (gpuUtil / 100));

    const ambientOffset = config.cooling === "hot_room" ? 8 : 0;

    // Gerçekçi soğutucu ölçeklemesi (yüksek TDP kartlar daha büyük soğutucularla gelir)
    const normalizedCpuPower = isLaptop ? effectiveCpuPower / 65 : effectiveCpuPower / 95;
    const normalizedGpuPower = isLaptop ? effectiveGpuPower / 115 : effectiveGpuPower / 240;

    let estimatedCpuTemp = 40 + ambientOffset + (24 * Math.pow(Math.max(0.25, normalizedCpuPower), 0.38) * (0.55 + 0.45 * (cpuUtil / 100))) / (totalCooling * 0.92);
    let estimatedGpuTemp = 38 + ambientOffset + (26 * Math.pow(Math.max(0.25, normalizedGpuPower), 0.32) * (0.45 + 0.55 * (gpuUtil / 100))) / (totalCooling * 0.92);

    if (config.frameGeneration !== "off") {
        estimatedGpuTemp += 2;
    }

    estimatedCpuTemp = Math.max(38, Math.min(96, estimatedCpuTemp));
    estimatedGpuTemp = Math.max(38, Math.min(94, estimatedGpuTemp));

    function statusFor(temp, isCpu) {
        const tiers = isCpu
            ? [
                { max: 55, status: "SERİN", color: "#34d399" },
                { max: 69, status: "NORMAL", color: "#38bdf8" },
                { max: 79, status: "ILIK", color: "#fbbf24" },
                { max: 87, status: "SICAK", color: "#fb923c" },
                { max: 100, status: "KRİTİK", color: "#fb7185" }
            ]
            : [
                { max: 56, status: "SERİN", color: "#34d399" },
                { max: 71, status: "NORMAL", color: "#38bdf8" },
                { max: 80, status: "ILIK", color: "#fbbf24" },
                { max: 86, status: "SICAK", color: "#fb923c" },
                { max: 100, status: "KRİTİK", color: "#fb7185" }
            ];
        for (const t of tiers) {
            if (temp <= t.max) return t;
        }
        return tiers[tiers.length - 1];
    }

    const cpuStatus = statusFor(estimatedCpuTemp, true);
    const gpuStatus = statusFor(estimatedGpuTemp, false);

    const cpuThrottleRisk = estimatedCpuTemp >= 88 ? "HIGH" : estimatedCpuTemp >= 79 ? "MODERATE" : "LOW";
    const gpuThrottleRisk = estimatedGpuTemp >= 85 ? "HIGH" : estimatedGpuTemp >= 78 ? "MODERATE" : "LOW";

    const maxTemp = Math.max(estimatedCpuTemp, estimatedGpuTemp);
    let overallThermalStatus = "EXCELLENT";
    if (maxTemp > 86) overallThermalStatus = "CONCERNING";
    else if (maxTemp > 78) overallThermalStatus = "ACCEPTABLE";
    else if (maxTemp > 67) overallThermalStatus = "GOOD";

    return {
        cpuTemperature: Math.round(estimatedCpuTemp),
        gpuTemperature: Math.round(estimatedGpuTemp),
        cpuThermalStatus: cpuStatus.status,
        gpuThermalStatus: gpuStatus.status,
        cpuThermalColor: cpuStatus.color,
        gpuThermalColor: gpuStatus.color,
        overallThermalStatus,
        cpuThrottleRisk,
        gpuThrottleRisk,
        coolingLabel: cooling.label
    };
}

function calculatePerformance(config) {
    const gpu = GPU_DATABASE.find(item => item.id === config.gpu);
    const cpu = CPU_DATABASE.find(item => item.id === config.cpu);
    const game = GAME_DATABASE.find(item => item.id === config.game);

    if (!gpu || !cpu || !game) {
        console.error("GPU, CPU veya oyun bulunamadı.");
        return null;
    }

    const isLaptop = config.platform === "laptop";
    const parsedGpuWatt = Number.parseInt(config.gpuWatt, 10);
    const parsedCpuWatt = Number.parseInt(config.cpuWatt, 10);
    const gpuWatt = isLaptop ? (Number.isFinite(parsedGpuWatt) && parsedGpuWatt > 0 ? parsedGpuWatt : 100) : null;
    const cpuWatt = isLaptop ? (Number.isFinite(parsedCpuWatt) && parsedCpuWatt > 0 ? parsedCpuWatt : 45) : null;

    // 1. Laptop güç ölçeklemesi (gerçek TGP/TDP eğrisi)
    let gpuPowerMult = 1.0;
    let cpuPowerMult = 1.0;
    if (isLaptop) {
        const refGpuTdp = Math.max(95, Math.min(175, gpu.tdp || 140));
        gpuPowerMult = Math.max(0.45, Math.min(1.02, Math.pow(gpuWatt / refGpuTdp, 0.58) * 0.96));
        const refCpuTdp = Math.max(55, Math.min(95, cpu.tdp || 65));
        cpuPowerMult = Math.max(0.55, Math.min(1.0, Math.pow(cpuWatt / refCpuTdp, 0.45) * 0.96));
    }

    // 2. Çözünürlük çarpanları (piksel sayısı bazlı GPU yükü, hafif CPU etkisi)
    const resolutionProfiles = {
        "720": { gpu: 1.92, cpu: 1.05, vram: -0.9, label: "720p HD" },
        "1080": { gpu: 1.46, cpu: 1.02, vram: -0.5, label: "1080p FHD" },
        "1080uw": { gpu: 1.24, cpu: 1.01, vram: -0.2, label: "2560×1080 UW" },
        "1440": { gpu: 1.00, cpu: 1.00, vram: 0.0, label: "1440p QHD" },
        "1440uw": { gpu: 0.80, cpu: 0.99, vram: 0.8, label: "3440×1440 UW" },
        "1600": { gpu: 0.91, cpu: 1.00, vram: 0.4, label: "1600p QHD+" },
        "2160": { gpu: 0.54, cpu: 0.96, vram: 2.2, label: "4K UHD" }
    };
    const res = resolutionProfiles[config.resolution] || resolutionProfiles["1440"];

    // 3. Genel grafik ön ayarı (GPU & CPU) — High = 1.0 referans
    const qualityProfiles = {
        low: { gpu: 1.48, cpu: 1.12, vram: -1.4 },
        medium: { gpu: 1.20, cpu: 1.05, vram: -0.7 },
        high: { gpu: 1.00, cpu: 1.00, vram: 0.0 },
        ultra: { gpu: 0.78, cpu: 0.94, vram: 1.0 }
    };
    const qual = qualityProfiles[config.quality] || qualityProfiles.high;

    // 4. Detaylı grafik ayarları (seçili ön ayara göre SADECE fark uygulanır — çift sayma yok!)
    const presetLevel = { low: 0, medium: 1, high: 2, ultra: 3 }[config.quality];
    const baseLevel = presetLevel === undefined ? 2 : presetLevel;
    const lvl = (v) => ({ low: 0, medium: 1, high: 2, ultra: 3 }[v] ?? baseLevel);

    const shadowsMult = Math.pow(0.92, lvl(config.shadows) - baseLevel);
    const texturesMult = Math.pow(0.975, lvl(config.textures) - baseLevel);
    const texturesVram = (lvl(config.textures) - baseLevel) * 0.95;
    const volumetricsMult = Math.pow(0.925, lvl(config.volumetrics) - baseLevel);
    const aaMult = { off: 1.06, fxaa: 1.03, taa: 1.00, msaa4x: 0.84 }[config.aa] || 1.0;
    const crowdCpuMult = Math.pow(0.915, lvl(config.crowd) - baseLevel);
    const crowdGpuMult = Math.pow(0.965, lvl(config.crowd) - baseLevel);

    // 5. FOV (Görüş açısı) etkisi
    const fovVal = Number(config.fov) || 90;
    const fovGpuMult = Math.max(0.84, Math.min(1.06, 1 - (fovVal - 90) * 0.0032));
    const fovCpuMult = Math.max(0.92, Math.min(1.03, 1 - (fovVal - 90) * 0.0014));

    // 6. Ray Tracing / Path Tracing (oyunun rtWeight'i ve GPU'nun rtFactor'üne göre)
    const rtMode = typeof config.rt === "boolean" ? (config.rt ? "medium" : "off") : (config.rt || "off");
    const rtWeight = game.rtWeight || 0;
    const rtFactor = gpu.rtFactor || 1.0;
    let rtGpuMult = 1.0;
    let rtCpuMult = 1.0;
    let rtVramAdd = 0.0;

    if (rtMode !== "off" && rtWeight > 0) {
        const basePenalty = {
            medium: 0.28,
            ultra: 0.44,
            pathtracing: 0.68
        }[rtMode] || 0;

        // GPU RT verimliliği zayıfsa (GTX 16, RDNA1/2) ceza büyür
        const archPenaltyScale = Math.max(0.62, Math.min(2.1, 1 / Math.pow(rtFactor, 0.72)));
        const hit = Math.min(0.86, basePenalty * Math.max(0.45, rtWeight) * archPenaltyScale);
        rtGpuMult = Math.max(0.14, 1 - hit);
        rtCpuMult = rtMode === "pathtracing" ? 0.90 : rtMode === "ultra" ? 0.93 : 0.96;
        rtVramAdd = rtMode === "pathtracing" ? 2.4 : rtMode === "ultra" ? 1.5 : 0.8;
    }

    // 7. Upscaling (sadece GPU render süresini azaltır — CPU limitindeyse etki etmez!)
    const upscaleGpuMult = {
        native: 1.00,
        dlaa: 0.95,
        quality: 1.28,
        balanced: 1.46,
        performance: 1.68,
        ultra_perf: 1.98
    }[config.upscaling] || 1.0;

    // 8. RAM kapasitesi, kanal/tip ve arka plan yükü
    let ramCpuMult = 1.0;
    let ramStutterPenalty = 1.0;
    if (config.ram <= 8) {
        ramCpuMult *= 0.84;
        ramStutterPenalty *= 0.72;
    } else if (config.ram >= 64) {
        ramCpuMult *= 1.02;
    }

    const ramTypeMult = {
        ddr4_single: 0.86,
        ddr4_dual: 0.97,
        ddr5_dual: 1.03,
        ddr5_xmp: 1.08
    }[config.ramType] || 1.0;
    ramCpuMult *= ramTypeMult;

    const bgLoadMult = {
        clean: 1.03,
        normal: 1.00,
        heavy: 0.84
    }[config.bgLoad] || 1.0;

    // 9. Grafik API (DX12 / DX11 / Vulkan)
    const apiProfile = {
        dx12: { gpu: 1.00, cpu: 1.00 },
        dx11: { gpu: 0.96, cpu: 0.93 },
        vulkan: { gpu: 1.03, cpu: 1.05 }
    }[config.api] || { gpu: 1.0, cpu: 1.0 };

    // 10. VRAM tahmini ve taşma analizi
    const gpuVram = gpu.vram || 8;
    const fgVramAdd = config.frameGeneration !== "off" ? 1.1 : 0;
    const upscaleVramDelta = config.upscaling === "performance" || config.upscaling === "ultra_perf" ? -0.6 : config.upscaling === "balanced" ? -0.3 : 0;
    const estimatedVram = Math.max(1.5, Number((
        (game.vramDemand || 7.0) +
        res.vram +
        qual.vram +
        texturesVram +
        rtVramAdd +
        fgVramAdd +
        upscaleVramDelta
    ).toFixed(1)));

    const vramOverflowGb = Math.max(0, estimatedVram - gpuVram);
    let vramGpuMult = 1.0;
    let vramLowMult = 1.0;
    let vramStatus = "ok";
    if (vramOverflowGb > 2.5) {
        vramGpuMult = 0.68;
        vramLowMult = 0.50;
        vramStatus = "critical";
    } else if (vramOverflowGb > 0.8) {
        vramGpuMult = 0.82;
        vramLowMult = 0.68;
        vramStatus = "warning";
    } else if (estimatedVram / gpuVram >= 0.88) {
        vramStatus = "tight";
    }

    // 11. Bağımsız GPU & CPU FPS hesaplaması
    const gpuBase = game.gpuBase || 80;
    const cpuBase = game.cpuBase || 140;

    let fpsGPU =
        gpuBase *
        ((gpu.score * gpuPowerMult) / 100) *
        res.gpu *
        qual.gpu *
        shadowsMult *
        texturesMult *
        volumetricsMult *
        aaMult *
        crowdGpuMult *
        fovGpuMult *
        rtGpuMult *
        upscaleGpuMult *
        apiProfile.gpu *
        vramGpuMult;

    let fpsCPU =
        cpuBase *
        ((cpu.score * cpuPowerMult) / 100) *
        res.cpu *
        qual.cpu *
        crowdCpuMult *
        fovCpuMult *
        rtCpuMult *
        ramCpuMult *
        bgLoadMult *
        apiProfile.cpu;

    // İlk geçiş — kullanım ve sıcaklık tahmini
    const rawTotalTime = Math.max(1000 / Math.max(5, fpsGPU), 1000 / Math.max(5, fpsCPU)) +
        0.08 * Math.min(1000 / Math.max(5, fpsGPU), 1000 / Math.max(5, fpsCPU));
    const preRawFps = 1000 / rawTotalTime;
    const preGpuUtil = Math.min(99, Math.max(18, Math.round((preRawFps / Math.max(1, fpsGPU)) * 100)));
    const preCpuUtil = Math.min(99, Math.max(15, Math.round((preRawFps / Math.max(1, fpsCPU)) * 100)));

    const thermalAnalysis = calculateTemperatures(
        config, gpu, cpu, game, isLaptop, gpuWatt, cpuWatt, preGpuUtil, preCpuUtil
    );

    // Yüksek sıcaklıkta thermal throttling etkisi
    if (thermalAnalysis.gpuTemperature >= 90) fpsGPU *= 0.90;
    else if (thermalAnalysis.gpuTemperature >= 86) fpsGPU *= 0.95;

    if (thermalAnalysis.cpuTemperature >= 92) fpsCPU *= 0.90;
    else if (thermalAnalysis.cpuTemperature >= 87) fpsCPU *= 0.95;

    // Final Frame-Time birleştirmesi (gerçek DX12/Vulkan davranışı)
    const tGPU = 1000 / Math.max(5, fpsGPU);
    const tCPU = 1000 / Math.max(5, fpsCPU);
    const tTotal = Math.max(tGPU, tCPU) + 0.08 * Math.min(tGPU, tCPU);

    const uncappedRenderFPS = Math.max(5, Math.round(1000 / tTotal));

    // Frame Generation (sadece görünen FPS'i artırır, gecikme ekler)
    const fgProfiles = {
        off: { mult: 1.0, latencyAdd: 0, lowRatio: 1.0 },
        "2x": { mult: 1.72, latencyAdd: 11, lowRatio: 0.95 },
        "3x": { mult: 2.35, latencyAdd: 17, lowRatio: 0.90 },
        "4x": { mult: 2.95, latencyAdd: 23, lowRatio: 0.85 }
    };
    const fg = fgProfiles[config.frameGeneration] || fgProfiles.off;
    const uncappedDisplayFPS = Math.max(5, Math.round(uncappedRenderFPS * fg.mult));

    // FPS Sınırı / V-Sync
    const refreshRate = Number(config.refreshRate) || 144;
    let capValue = null;
    if (config.fpsCap === "vsync") capValue = refreshRate;
    else if (config.fpsCap && config.fpsCap !== "unlimited") {
        const parsedCap = Number(config.fpsCap);
        if (Number.isFinite(parsedCap) && parsedCap > 0) capValue = parsedCap;
    }

    const displayFPS = capValue ? Math.min(uncappedDisplayFPS, capValue) : uncappedDisplayFPS;
    const renderedFPS = capValue ? Math.min(uncappedRenderFPS, Math.max(5, Math.round(capValue / fg.mult))) : uncappedRenderFPS;

    // 1% Low ve 0.1% Low (gerçekçi istikrar hesabı)
    const oneLowRatio = (tCPU > tGPU ? 0.69 : 0.74) * vramLowMult * ramStutterPenalty * fg.lowRatio;
    const zeroLowRatio = (tCPU > tGPU ? 0.54 : 0.60) * vramLowMult * ramStutterPenalty * fg.lowRatio;

    const onePercentLow = Math.max(1, Math.min(renderedFPS, Math.round(renderedFPS * oneLowRatio)));
    const zeroPointOneLow = Math.max(1, Math.min(onePercentLow, Math.round(renderedFPS * zeroLowRatio)));

    // Toplam gecikme (kare süresi + sistem/FG gecikmesi)
    const frameTimeMs = Number((1000 / Math.max(1, renderedFPS)).toFixed(1));
    const totalLatencyMs = Math.round(frameTimeMs * 1.35 + fg.latencyAdd + (config.ram <= 8 ? 6 : 0));

    // Gerçek GPU / CPU kullanım yüzdeleri (cap sonrası)
    const activeRatio = Math.min(1, renderedFPS / Math.max(1, uncappedRenderFPS));
    const gpuUtil = Math.min(99, Math.max(12, Math.round((renderedFPS / Math.max(1, fpsGPU)) * 100 * Math.max(0.85, activeRatio))));
    const cpuUtil = Math.min(99, Math.max(12, Math.round((renderedFPS / Math.max(1, fpsCPU)) * 100 * Math.max(0.85, activeRatio))));

    // Darboğaz kararı
    const diffRatio = Math.abs(fpsGPU - fpsCPU) / Math.max(fpsGPU, fpsCPU);
    const bottleneckPercent = Math.round(diffRatio * 100);
    let bottleneck = "DENGELİ";
    let bottleneckType = "balanced";
    let bottleneckNote = "Ekran kartı ve işlemci bu ayarlarda oldukça dengeli çalışıyor.";

    if (bottleneckPercent >= 12) {
        if (fpsGPU < fpsCPU) {
            bottleneck = "GPU";
            bottleneckType = "gpu";
            bottleneckNote = `Ekran kartı sınırlı (~%${bottleneckPercent} fark). Upscaling açmak veya gölge/RT düşürmek FPS'i en çok artırır.`;
        } else {
            bottleneck = "CPU";
            bottleneckType = "cpu";
            bottleneckNote = `İşlemci sınırlı (~%${bottleneckPercent} fark). Kalabalık/çizim mesafesini düşürmek veya arka plan uygulamalarını kapatmak yardımcı olur.`;
        }
    }

    // Monitör Hz uyumu
    const hzRatio = Math.round((displayFPS / refreshRate) * 100);
    const hzStatus = displayFPS >= refreshRate
        ? `${refreshRate} Hz monitörünüzü tam besler (${hzRatio}%)`
        : `${refreshRate} Hz monitör için %${hzRatio} kapasite`;

    // Darboğaz yüzdesi çubuğu (GPU vs CPU kapasite payı)
    const gpuPowerTotal = Math.max(1, fpsGPU + fpsCPU);
    const gpuShare = Math.round((fpsGPU / gpuPowerTotal) * 100);
    const cpuShare = 100 - gpuShare;

    // 768 satırlık kalibre benchmark veritabanı eşleşme kontrolü
    const hasBenchmark = typeof BENCHMARK_DATABASE !== "undefined" && BENCHMARK_DATABASE.some(item =>
        item.game === config.game &&
        item.gpu === config.gpu &&
        item.resolution === config.resolution &&
        item.quality === config.quality &&
        item.rt === rtMode &&
        item.upscaling === config.upscaling &&
        item.frameGeneration === config.frameGeneration
    );

    return {
        gameId: game.id,
        game: game.name,
        genre: game.genre || "PC",
        gpuId: gpu.id,
        gpu: gpu.name,
        gpuVram,
        cpu: cpu.name,
        platform: isLaptop ? "Laptop" : "Masaüstü",
        gpuWatt,
        cpuWatt,
        ram: config.ram,
        ramType: config.ramType,
        resolution: config.resolution,
        resolutionLabel: res.label,
        quality: config.quality,
        rt: rtMode,
        upscaling: config.upscaling,
        frameGeneration: config.frameGeneration,
        api: config.api || "dx12",
        refreshRate,
        hzStatus,
        hzSaturated: displayFPS >= refreshRate,
        isCapped: Boolean(capValue && uncappedDisplayFPS > capValue),
        isBenchmark: hasBenchmark,
        averageFPS: displayFPS,
        renderedFPS,
        uncappedDisplayFPS,
        minimumFPS: Math.max(1, Math.round(displayFPS * 0.78)),
        maximumFPS: Math.round(displayFPS * 1.11),
        onePercentLow,
        zeroPointOneLow,
        frameTimeMs,
        totalLatencyMs,
        gpuUtil,
        cpuUtil,
        gpuTimeMs: Number(tGPU.toFixed(1)),
        cpuTimeMs: Number(tCPU.toFixed(1)),
        bottleneck,
        bottleneckType,
        bottleneckPercent,
        bottleneckNote,
        gpuShare,
        cpuShare,
        estimatedVram,
        vramStatus,
        vramOverflowGb: Number(vramOverflowGb.toFixed(1)),
        rtSupported: rtWeight > 0,
        thermalAnalysis
    };
}
