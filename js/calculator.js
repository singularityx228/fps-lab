function calculateTemperatures(config, gpu, cpu, game, isLaptop, gpuWatt, cpuWatt) {
    const baseCpuTemp = 54;
    const baseGpuTemp = 58;

    const coolingFactor = isLaptop ? 0.85 : 1.50;

    const cpuPowerEstimate = isLaptop ? cpuWatt : cpu.score * 1.2;
    const gpuPowerEstimate = isLaptop ? gpuWatt : gpu.score * 1.5;

    const gameLoadFactors = {
        cyberpunk2077: 1.25,
        reddead2: 1.22,
        black_myth_wukong: 1.28,
        alan_wake_2: 1.30,
        starfield: 1.25,
        the_last_of_us: 1.22,
        gtavi: 1.18,
        witcher_3: 1.20,
        elden_ring: 1.18,
        death_stranding_2: 1.15,
        gta5: 1.15,
        god_of_war_ragnarok: 1.15,
        spiderman2: 1.15,
        horizon_forbidden_west: 1.15,
        fortnite: 0.95,
        valorant: 0.90,
        cs2: 0.90,
        overwatch2: 0.92,
        apex: 0.94,
        minecraft: 0.80,
        among_us: 0.75,
        stardew_valley: 0.75,
        default: 1.0
    };

    const gameLoadFactor = gameLoadFactors[game.id] || gameLoadFactors.default;

    const resolutionLoad = {
        "1080": 0.85,
        "1440": 1.0,
        "1600": 1.15,
        "2160": 1.35
    };

    const qualityLoad = {
        low: 0.70,
        medium: 0.85,
        high: 1.0,
        ultra: 1.25
    };

    let graphicsLoad = (resolutionLoad[config.resolution] || 1.0) * (qualityLoad[config.quality] || 1.0);
    if (config.rt) {
        graphicsLoad *= 1.20;
    }

    const cpuPowerFactor = Math.pow(Math.max(10, cpuPowerEstimate) / 65, 0.8);
    let cpuTempIncrease = (cpuPowerFactor * 15 + (gameLoadFactor - 1) * 20) / coolingFactor;
    if (config.resolution === "2160") {
        cpuTempIncrease += 4;
    }
    const estimatedCpuTemp = Math.max(40, Math.min(95, baseCpuTemp + cpuTempIncrease));

    const upscalingCooling = {
        native: 1.0,
        quality: 0.95,
        balanced: 0.90,
        performance: 0.85
    };

    const gpuPowerFactor = Math.pow(Math.max(15, gpuPowerEstimate) / 150, 0.75);
    let gpuTempIncrease = ((gpuPowerFactor * 20 + (graphicsLoad - 1) * 25) / coolingFactor) * (upscalingCooling[config.upscaling] || 1.0);
    if (config.frameGeneration !== "off") {
        gpuTempIncrease += 4;
    }
    const estimatedGpuTemp = Math.max(45, Math.min(95, baseGpuTemp + gpuTempIncrease));

    function getThermalStatus(temp, type) {
        const ranges = type === "cpu"
            ? [
                { max: 52, status: "SERİN", code: "COOL", color: "#34d399" },
                { max: 66, status: "NORMAL", code: "NORMAL", color: "#38bdf8" },
                { max: 76, status: "ILIK", code: "WARM", color: "#fbbf24" },
                { max: 85, status: "SICAK", code: "HOT", color: "#fb923c" },
                { max: 90, status: "ÇOK SICAK", code: "VERY HOT", color: "#fb7185" },
                { max: 100, status: "KRİTİK", code: "CRITICAL", color: "#f43f5e" }
            ]
            : [
                { max: 56, status: "SERİN", code: "COOL", color: "#34d399" },
                { max: 70, status: "NORMAL", code: "NORMAL", color: "#38bdf8" },
                { max: 80, status: "ILIK", code: "WARM", color: "#fbbf24" },
                { max: 86, status: "SICAK", code: "HOT", color: "#fb923c" },
                { max: 90, status: "ÇOK SICAK", code: "VERY HOT", color: "#fb7185" },
                { max: 100, status: "KRİTİK", code: "CRITICAL", color: "#f43f5e" }
            ];

        for (const range of ranges) {
            if (temp <= range.max) {
                return range;
            }
        }
        return ranges[ranges.length - 1];
    }

    const cpuStatus = getThermalStatus(estimatedCpuTemp, "cpu");
    const gpuStatus = getThermalStatus(estimatedGpuTemp, "gpu");

    const cpuThrottleRisk = estimatedCpuTemp >= 85 ? "HIGH" : estimatedCpuTemp >= 75 ? "MODERATE" : "LOW";
    const gpuThrottleRisk = estimatedGpuTemp >= 85 ? "HIGH" : estimatedGpuTemp >= 80 ? "MODERATE" : "LOW";

    const maxTemp = Math.max(estimatedCpuTemp, estimatedGpuTemp);
    let overallThermalStatus = "EXCELLENT";
    if (maxTemp > 85) {
        overallThermalStatus = "CONCERNING";
    } else if (maxTemp > 75) {
        overallThermalStatus = "ACCEPTABLE";
    } else if (maxTemp > 65) {
        overallThermalStatus = "GOOD";
    }

    return {
        cpuTemperature: Math.round(estimatedCpuTemp),
        gpuTemperature: Math.round(estimatedGpuTemp),
        cpuThermalStatus: cpuStatus.status,
        gpuThermalStatus: gpuStatus.status,
        cpuThermalColor: cpuStatus.color,
        gpuThermalColor: gpuStatus.color,
        overallThermalStatus,
        cpuThrottleRisk,
        gpuThrottleRisk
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

    let thermalAnalysis;
    try {
        thermalAnalysis = calculateTemperatures(config, gpu, cpu, game, isLaptop, gpuWatt, cpuWatt);
    } catch (error) {
        console.error("Sıcaklık hesaplaması hatası:", error);
        thermalAnalysis = {
            cpuTemperature: 58,
            gpuTemperature: 62,
            cpuThermalStatus: "NORMAL",
            gpuThermalStatus: "NORMAL",
            cpuThermalColor: "#38bdf8",
            gpuThermalColor: "#38bdf8",
            overallThermalStatus: "GOOD",
            cpuThrottleRisk: "LOW",
            gpuThrottleRisk: "LOW"
        };
    }

    const benchmark = BENCHMARK_DATABASE.find(item =>
        item.game === config.game &&
        item.gpu === config.gpu &&
        item.resolution === config.resolution &&
        item.quality === config.quality &&
        item.rt === Boolean(config.rt) &&
        item.upscaling === config.upscaling &&
        item.frameGeneration === config.frameGeneration
    );

    let gpuMultiplier = 1;
    let cpuMultiplier = 1;
    if (isLaptop) {
        gpuMultiplier = Math.max(0.4, Math.pow(gpuWatt / 150, 0.75));
        cpuMultiplier = Math.max(0.5, Math.pow(cpuWatt / 65, 0.7));
    }

    const effectiveGpuScore = gpu.score * gpuMultiplier;
    const effectiveCpuScore = cpu.score * cpuMultiplier;

    let baseFps;
    let lowOneRatio = 0.72;
    let lowPointOneRatio = 0.58;

    if (benchmark) {
        baseFps = benchmark.averageFPS * gpuMultiplier * (cpuMultiplier / 1);
        if (benchmark.averageFPS > 0 && benchmark.onePercentLow) {
            lowOneRatio = benchmark.onePercentLow / benchmark.averageFPS;
        }
        if (benchmark.averageFPS > 0 && benchmark.zeroPointOneLow) {
            lowPointOneRatio = benchmark.zeroPointOneLow / benchmark.averageFPS;
        }
    } else {
        baseFps =
            55 *
            (effectiveGpuScore / 100) *
            (effectiveCpuScore / 100) *
            (game.optimization_score || 1);

        const resolutionMultiplier = {
            "1080": 1.35,
            "1440": 1.0,
            "1600": 0.88,
            "2160": 0.62
        };
        baseFps *= resolutionMultiplier[config.resolution] || 1;

        const qualityMultiplier = {
            low: 1.35,
            medium: 1.15,
            high: 1.0,
            ultra: 0.82
        };
        baseFps *= qualityMultiplier[config.quality] || 1;

        if (config.rt) {
            baseFps *= 0.68;
        }

        const upscaleMultiplier = {
            native: 1.0,
            quality: 1.22,
            balanced: 1.35,
            performance: 1.55
        };
        baseFps *= upscaleMultiplier[config.upscaling] || 1;
    }

    // RAM etkisi
    if (config.ram < 16) {
        baseFps *= 0.82;
    } else if (config.ram >= 64) {
        baseFps *= 1.04;
    } else if (config.ram >= 32) {
        baseFps *= 1.03;
    }

    // Yüksek sıcaklıkta hafif thermal throttling simülasyonu
    if (thermalAnalysis.gpuTemperature >= 90 || thermalAnalysis.cpuTemperature >= 90) {
        baseFps *= 0.92;
    } else if (thermalAnalysis.gpuTemperature >= 86 || thermalAnalysis.cpuTemperature >= 86) {
        baseFps *= 0.96;
    }

    const renderedFPS = Math.max(5, Math.round(baseFps));

    const fgMultipliers = {
        off: 1,
        "2x": 1.55,
        "3x": 2.1,
        "4x": 2.65
    };
    const fgFactor = fgMultipliers[config.frameGeneration] || 1;
    const displayFPS = Math.max(5, Math.round(renderedFPS * fgFactor));

    const onePercentLow = Math.max(1, Math.round(renderedFPS * lowOneRatio));
    const zeroPointOneLow = Math.max(1, Math.round(renderedFPS * lowPointOneRatio));

    // Dengeli darboğaz analizi
    const totalScore = Math.max(1, effectiveGpuScore + effectiveCpuScore);
    const gpuShare = Math.round((effectiveGpuScore / totalScore) * 100);
    const cpuShare = 100 - gpuShare;
    const ratioDiff = Math.abs(effectiveGpuScore - effectiveCpuScore) / Math.max(effectiveGpuScore, effectiveCpuScore);
    const bottleneckPercent = Math.round(ratioDiff * 100);

    let bottleneck = "DENGELİ";
    let bottleneckType = "balanced";
    let bottleneckNote = "Ekran kartı ve işlemci birbirine çok yakın performansta çalışıyor.";

    if (bottleneckPercent >= 12) {
        if (effectiveGpuScore < effectiveCpuScore) {
            bottleneck = "GPU";
            bottleneckType = "gpu";
            bottleneckNote = `Sistem ağırlıklı olarak ekran kartı sınırlı (~%${bottleneckPercent} fark).`;
        } else {
            bottleneck = "CPU";
            bottleneckType = "cpu";
            bottleneckNote = `İşlemci bazı sahnelerde ekran kartını sınırlayabilir (~%${bottleneckPercent} fark).`;
        }
    }

    return {
        game: game.name,
        gpu: gpu.name,
        cpu: cpu.name,
        platform: isLaptop ? "Laptop" : "Masaüstü",
        gpuWatt,
        cpuWatt,
        ram: config.ram,
        resolution: config.resolution,
        quality: config.quality,
        rt: Boolean(config.rt),
        upscaling: config.upscaling,
        frameGeneration: config.frameGeneration,
        isBenchmark: Boolean(benchmark),
        averageFPS: displayFPS,
        renderedFPS,
        minimumFPS: Math.max(1, Math.round(displayFPS * 0.76)),
        maximumFPS: Math.round(displayFPS * 1.12),
        onePercentLow,
        zeroPointOneLow,
        bottleneck,
        bottleneckType,
        bottleneckPercent,
        bottleneckNote,
        gpuShare,
        cpuShare,
        thermalAnalysis
    };
}
