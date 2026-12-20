// GPU Veritabanı — Referans 100 = ~RTX 3070 / RX 6750 XT / RTX 2080 Ti (1440p raster)
// score: bağıl raster performans (RTX 3070 ≈ 96-100, RTX 4090 ≈ 200, RTX 5090 ≈ 255)
// rtFactor: Ray Tracing verimlilik çarpanı (1.0 = referans RTX 30 seviyesi)
// vram: bellek kapasitesi (GB), tdp: tipik masaüstü güç (W)

const GPU_DATABASE = [
    // NVIDIA GTX 10
    { id: "gtx1050_ti", name: "NVIDIA GeForce GTX 1050 Ti", score: 24, vram: 4, vendor: "nvidia", arch: "pascal", rtFactor: 0.15, tdp: 75 },
    { id: "gtx1060_6gb", name: "NVIDIA GeForce GTX 1060 6GB", score: 36, vram: 6, vendor: "nvidia", arch: "pascal", rtFactor: 0.18, tdp: 120 },
    { id: "gtx1070", name: "NVIDIA GeForce GTX 1070", score: 52, vram: 8, vendor: "nvidia", arch: "pascal", rtFactor: 0.20, tdp: 150 },
    { id: "gtx1070_ti", name: "NVIDIA GeForce GTX 1070 Ti", score: 58, vram: 8, vendor: "nvidia", arch: "pascal", rtFactor: 0.20, tdp: 180 },
    { id: "gtx1080", name: "NVIDIA GeForce GTX 1080", score: 66, vram: 8, vendor: "nvidia", arch: "pascal", rtFactor: 0.22, tdp: 180 },
    { id: "gtx1080_ti", name: "NVIDIA GeForce GTX 1080 Ti", score: 86, vram: 11, vendor: "nvidia", arch: "pascal", rtFactor: 0.24, tdp: 250 },

    // NVIDIA GTX 16
    { id: "gtx1650", name: "NVIDIA GeForce GTX 1650", score: 34, vram: 4, vendor: "nvidia", arch: "gtx16", rtFactor: 0.25, tdp: 75 },
    { id: "gtx1650_super", name: "NVIDIA GeForce GTX 1650 SUPER", score: 44, vram: 4, vendor: "nvidia", arch: "gtx16", rtFactor: 0.28, tdp: 100 },
    { id: "gtx1660", name: "NVIDIA GeForce GTX 1660", score: 50, vram: 6, vendor: "nvidia", arch: "gtx16", rtFactor: 0.30, tdp: 120 },
    { id: "gtx1660_super", name: "NVIDIA GeForce GTX 1660 SUPER", score: 57, vram: 6, vendor: "nvidia", arch: "gtx16", rtFactor: 0.32, tdp: 125 },
    { id: "gtx1660_ti", name: "NVIDIA GeForce GTX 1660 Ti", score: 60, vram: 6, vendor: "nvidia", arch: "gtx16", rtFactor: 0.32, tdp: 120 },

    // NVIDIA RTX 20
    { id: "rtx2060", name: "NVIDIA GeForce RTX 2060", score: 67, vram: 6, vendor: "nvidia", arch: "rtx20", rtFactor: 0.72, tdp: 160 },
    { id: "rtx2060_super", name: "NVIDIA GeForce RTX 2060 SUPER", score: 75, vram: 8, vendor: "nvidia", arch: "rtx20", rtFactor: 0.76, tdp: 175 },
    { id: "rtx2070", name: "NVIDIA GeForce RTX 2070", score: 80, vram: 8, vendor: "nvidia", arch: "rtx20", rtFactor: 0.78, tdp: 175 },
    { id: "rtx2070_super", name: "NVIDIA GeForce RTX 2070 SUPER", score: 88, vram: 8, vendor: "nvidia", arch: "rtx20", rtFactor: 0.80, tdp: 215 },
    { id: "rtx2080", name: "NVIDIA GeForce RTX 2080", score: 93, vram: 8, vendor: "nvidia", arch: "rtx20", rtFactor: 0.82, tdp: 215 },
    { id: "rtx2080_super", name: "NVIDIA GeForce RTX 2080 SUPER", score: 98, vram: 8, vendor: "nvidia", arch: "rtx20", rtFactor: 0.84, tdp: 250 },
    { id: "rtx2080_ti", name: "NVIDIA GeForce RTX 2080 Ti", score: 112, vram: 11, vendor: "nvidia", arch: "rtx20", rtFactor: 0.88, tdp: 250 },

    // NVIDIA RTX 30
    { id: "rtx3050", name: "NVIDIA GeForce RTX 3050", score: 54, vram: 8, vendor: "nvidia", arch: "rtx30", rtFactor: 0.86, tdp: 130 },
    { id: "rtx3060", name: "NVIDIA GeForce RTX 3060", score: 74, vram: 12, vendor: "nvidia", arch: "rtx30", rtFactor: 0.94, tdp: 170 },
    { id: "rtx3060_ti", name: "NVIDIA GeForce RTX 3060 Ti", score: 92, vram: 8, vendor: "nvidia", arch: "rtx30", rtFactor: 0.98, tdp: 200 },
    { id: "rtx3070", name: "NVIDIA GeForce RTX 3070", score: 100, vram: 8, vendor: "nvidia", arch: "rtx30", rtFactor: 1.00, tdp: 220 },
    { id: "rtx3070_ti", name: "NVIDIA GeForce RTX 3070 Ti", score: 108, vram: 8, vendor: "nvidia", arch: "rtx30", rtFactor: 1.02, tdp: 290 },
    { id: "rtx3080", name: "NVIDIA GeForce RTX 3080", score: 130, vram: 10, vendor: "nvidia", arch: "rtx30", rtFactor: 1.05, tdp: 320 },
    { id: "rtx3080_ti", name: "NVIDIA GeForce RTX 3080 Ti", score: 142, vram: 12, vendor: "nvidia", arch: "rtx30", rtFactor: 1.07, tdp: 350 },
    { id: "rtx3090", name: "NVIDIA GeForce RTX 3090", score: 146, vram: 24, vendor: "nvidia", arch: "rtx30", rtFactor: 1.08, tdp: 350 },
    { id: "rtx3090_ti", name: "NVIDIA GeForce RTX 3090 Ti", score: 158, vram: 24, vendor: "nvidia", arch: "rtx30", rtFactor: 1.10, tdp: 450 },

    // NVIDIA RTX 40
    { id: "rtx4050_laptop", name: "NVIDIA GeForce RTX 4050 (Laptop)", score: 62, vram: 6, vendor: "nvidia", arch: "rtx40", rtFactor: 1.05, tdp: 95 },
    { id: "rtx4060", name: "NVIDIA GeForce RTX 4060", score: 86, vram: 8, vendor: "nvidia", arch: "rtx40", rtFactor: 1.12, tdp: 115 },
    { id: "rtx4060_ti", name: "NVIDIA GeForce RTX 4060 Ti", score: 102, vram: 8, vendor: "nvidia", arch: "rtx40", rtFactor: 1.16, tdp: 160 },
    { id: "rtx4060_ti_16", name: "NVIDIA GeForce RTX 4060 Ti 16GB", score: 103, vram: 16, vendor: "nvidia", arch: "rtx40", rtFactor: 1.16, tdp: 165 },
    { id: "rtx4070", name: "NVIDIA GeForce RTX 4070", score: 128, vram: 12, vendor: "nvidia", arch: "rtx40", rtFactor: 1.22, tdp: 200 },
    { id: "rtx4070_super", name: "NVIDIA GeForce RTX 4070 SUPER", score: 146, vram: 12, vendor: "nvidia", arch: "rtx40", rtFactor: 1.26, tdp: 220 },
    { id: "rtx4070_ti", name: "NVIDIA GeForce RTX 4070 Ti", score: 156, vram: 12, vendor: "nvidia", arch: "rtx40", rtFactor: 1.28, tdp: 285 },
    { id: "rtx4070_ti_super", name: "NVIDIA GeForce RTX 4070 Ti SUPER", score: 168, vram: 16, vendor: "nvidia", arch: "rtx40", rtFactor: 1.30, tdp: 285 },
    { id: "rtx4080", name: "NVIDIA GeForce RTX 4080", score: 186, vram: 16, vendor: "nvidia", arch: "rtx40", rtFactor: 1.32, tdp: 320 },
    { id: "rtx4080_super", name: "NVIDIA GeForce RTX 4080 SUPER", score: 192, vram: 16, vendor: "nvidia", arch: "rtx40", rtFactor: 1.33, tdp: 320 },
    { id: "rtx4090", name: "NVIDIA GeForce RTX 4090", score: 238, vram: 24, vendor: "nvidia", arch: "rtx40", rtFactor: 1.38, tdp: 450 },

    // NVIDIA RTX 50
    { id: "rtx5050", name: "NVIDIA GeForce RTX 5050", score: 78, vram: 8, vendor: "nvidia", arch: "rtx50", rtFactor: 1.18, tdp: 130 },
    { id: "rtx5060", name: "NVIDIA GeForce RTX 5060", score: 108, vram: 8, vendor: "nvidia", arch: "rtx50", rtFactor: 1.28, tdp: 145 },
    { id: "rtx5060_ti_8", name: "NVIDIA GeForce RTX 5060 Ti 8GB", score: 124, vram: 8, vendor: "nvidia", arch: "rtx50", rtFactor: 1.32, tdp: 180 },
    { id: "rtx5060_ti", name: "NVIDIA GeForce RTX 5060 Ti 16GB", score: 126, vram: 16, vendor: "nvidia", arch: "rtx50", rtFactor: 1.32, tdp: 180 },
    { id: "rtx5070", name: "NVIDIA GeForce RTX 5070", score: 152, vram: 12, vendor: "nvidia", arch: "rtx50", rtFactor: 1.36, tdp: 250 },
    { id: "rtx5070_ti", name: "NVIDIA GeForce RTX 5070 Ti", score: 188, vram: 16, vendor: "nvidia", arch: "rtx50", rtFactor: 1.42, tdp: 300 },
    { id: "rtx5080", name: "NVIDIA GeForce RTX 5080", score: 215, vram: 16, vendor: "nvidia", arch: "rtx50", rtFactor: 1.46, tdp: 360 },
    { id: "rtx5090", name: "NVIDIA GeForce RTX 5090", score: 295, vram: 32, vendor: "nvidia", arch: "rtx50", rtFactor: 1.54, tdp: 575 },

    // AMD RX 500 & 5000
    { id: "rx570", name: "AMD Radeon RX 570", score: 32, vram: 4, vendor: "amd", arch: "gcn", rtFactor: 0.22, tdp: 150 },
    { id: "rx580", name: "AMD Radeon RX 580", score: 38, vram: 8, vendor: "amd", arch: "gcn", rtFactor: 0.24, tdp: 185 },
    { id: "rx590", name: "AMD Radeon RX 590", score: 42, vram: 8, vendor: "amd", arch: "gcn", rtFactor: 0.25, tdp: 225 },
    { id: "rx5500xt", name: "AMD Radeon RX 5500 XT", score: 49, vram: 8, vendor: "amd", arch: "rdna1", rtFactor: 0.28, tdp: 130 },
    { id: "rx5600xt", name: "AMD Radeon RX 5600 XT", score: 66, vram: 6, vendor: "amd", arch: "rdna1", rtFactor: 0.30, tdp: 150 },
    { id: "rx5700", name: "AMD Radeon RX 5700", score: 74, vram: 8, vendor: "amd", arch: "rdna1", rtFactor: 0.32, tdp: 180 },
    { id: "rx5700xt", name: "AMD Radeon RX 5700 XT", score: 83, vram: 8, vendor: "amd", arch: "rdna1", rtFactor: 0.34, tdp: 225 },

    // AMD RX 6000
    { id: "rx6500xt", name: "AMD Radeon RX 6500 XT", score: 42, vram: 4, vendor: "amd", arch: "rdna2", rtFactor: 0.45, tdp: 107 },
    { id: "rx6600", name: "AMD Radeon RX 6600", score: 72, vram: 8, vendor: "amd", arch: "rdna2", rtFactor: 0.62, tdp: 132 },
    { id: "rx6600xt", name: "AMD Radeon RX 6600 XT", score: 84, vram: 8, vendor: "amd", arch: "rdna2", rtFactor: 0.66, tdp: 160 },
    { id: "rx6650xt", name: "AMD Radeon RX 6650 XT", score: 88, vram: 8, vendor: "amd", arch: "rdna2", rtFactor: 0.67, tdp: 180 },
    { id: "rx6700xt", name: "AMD Radeon RX 6700 XT", score: 102, vram: 12, vendor: "amd", arch: "rdna2", rtFactor: 0.70, tdp: 230 },
    { id: "rx6750xt", name: "AMD Radeon RX 6750 XT", score: 108, vram: 12, vendor: "amd", arch: "rdna2", rtFactor: 0.71, tdp: 250 },
    { id: "rx6800", name: "AMD Radeon RX 6800", score: 124, vram: 16, vendor: "amd", arch: "rdna2", rtFactor: 0.74, tdp: 250 },
    { id: "rx6800xt", name: "AMD Radeon RX 6800 XT", score: 142, vram: 16, vendor: "amd", arch: "rdna2", rtFactor: 0.76, tdp: 300 },
    { id: "rx6900xt", name: "AMD Radeon RX 6900 XT", score: 150, vram: 16, vendor: "amd", arch: "rdna2", rtFactor: 0.78, tdp: 300 },
    { id: "rx6950xt", name: "AMD Radeon RX 6950 XT", score: 160, vram: 16, vendor: "amd", arch: "rdna2", rtFactor: 0.80, tdp: 335 },

    // AMD RX 7000 & 9000
    { id: "rx7600", name: "AMD Radeon RX 7600", score: 82, vram: 8, vendor: "amd", arch: "rdna3", rtFactor: 0.78, tdp: 165 },
    { id: "rx7600xt", name: "AMD Radeon RX 7600 XT", score: 88, vram: 16, vendor: "amd", arch: "rdna3", rtFactor: 0.80, tdp: 190 },
    { id: "rx7700xt", name: "AMD Radeon RX 7700 XT", score: 118, vram: 12, vendor: "amd", arch: "rdna3", rtFactor: 0.84, tdp: 245 },
    { id: "rx7800xt", name: "AMD Radeon RX 7800 XT", score: 142, vram: 16, vendor: "amd", arch: "rdna3", rtFactor: 0.86, tdp: 263 },
    { id: "rx7900gre", name: "AMD Radeon RX 7900 GRE", score: 158, vram: 16, vendor: "amd", arch: "rdna3", rtFactor: 0.88, tdp: 260 },
    { id: "rx7900xt", name: "AMD Radeon RX 7900 XT", score: 174, vram: 20, vendor: "amd", arch: "rdna3", rtFactor: 0.90, tdp: 315 },
    { id: "rx7900xtx", name: "AMD Radeon RX 7900 XTX", score: 202, vram: 24, vendor: "amd", arch: "rdna3", rtFactor: 0.94, tdp: 355 },
    { id: "rx9070", name: "AMD Radeon RX 9070", score: 162, vram: 16, vendor: "amd", arch: "rdna4", rtFactor: 1.16, tdp: 220 },
    { id: "rx9070xt", name: "AMD Radeon RX 9070 XT", score: 190, vram: 16, vendor: "amd", arch: "rdna4", rtFactor: 1.22, tdp: 304 },

    // INTEL ARC
    { id: "arc_a380", name: "Intel Arc A380", score: 36, vram: 6, vendor: "intel", arch: "arc", rtFactor: 0.72, tdp: 75 },
    { id: "arc_a580", name: "Intel Arc A580", score: 66, vram: 8, vendor: "intel", arch: "arc", rtFactor: 0.84, tdp: 185 },
    { id: "arc_a750", name: "Intel Arc A750", score: 78, vram: 8, vendor: "intel", arch: "arc", rtFactor: 0.88, tdp: 225 },
    { id: "arc_a770", name: "Intel Arc A770", score: 86, vram: 16, vendor: "intel", arch: "arc", rtFactor: 0.90, tdp: 225 },
    { id: "arc_b580", name: "Intel Arc B580", score: 102, vram: 12, vendor: "intel", arch: "battlemage", rtFactor: 1.02, tdp: 190 }
];
