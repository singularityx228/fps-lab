// CPU Veritabanı — Oyun içi tek çekirdek / önbellek bazlı referans 100 = i5-14400F / Ryzen 7 5700X
// score: oyun içi maksimum kare besleme gücü (9800X3D ≈ 168, i5-12400F ≈ 88)
// tdp: tipik oyun içi güç tüketimi tahmini (W)

const CPU_DATABASE = [
    // INTEL
    { id: "i5_9400f", name: "Intel Core i5-9400F", score: 62, tdp: 55, vendor: "intel" },
    { id: "i5_10400f", name: "Intel Core i5-10400F", score: 70, tdp: 60, vendor: "intel" },
    { id: "i5_11400f", name: "Intel Core i5-11400F", score: 78, tdp: 70, vendor: "intel" },
    { id: "i5_12400f", name: "Intel Core i5-12400F", score: 90, tdp: 60, vendor: "intel" },
    { id: "i5_13400f", name: "Intel Core i5-13400F", score: 96, tdp: 68, vendor: "intel" },
    { id: "i5_14400f", name: "Intel Core i5-14400F", score: 100, tdp: 70, vendor: "intel" },
    { id: "i5_14600k", name: "Intel Core i5-14600K", score: 126, tdp: 110, vendor: "intel" },
    { id: "i7_10700k", name: "Intel Core i7-10700K", score: 86, tdp: 95, vendor: "intel" },
    { id: "i7_11700k", name: "Intel Core i7-11700K", score: 94, tdp: 110, vendor: "intel" },
    { id: "i7_12700k", name: "Intel Core i7-12700K", score: 114, tdp: 115, vendor: "intel" },
    { id: "i7_13700k", name: "Intel Core i7-13700K", score: 132, tdp: 135, vendor: "intel" },
    { id: "i7_14700k", name: "Intel Core i7-14700K", score: 138, tdp: 145, vendor: "intel" },
    { id: "i9_10900k", name: "Intel Core i9-10900K", score: 96, tdp: 115, vendor: "intel" },
    { id: "i9_11900k", name: "Intel Core i9-11900K", score: 102, tdp: 125, vendor: "intel" },
    { id: "i9_12900k", name: "Intel Core i9-12900K", score: 124, tdp: 135, vendor: "intel" },
    { id: "i9_13900k", name: "Intel Core i9-13900K", score: 142, tdp: 155, vendor: "intel" },
    { id: "i9_14900k", name: "Intel Core i9-14900K", score: 146, tdp: 165, vendor: "intel" },
    { id: "i9_14900hx", name: "Intel Core i9-14900HX", score: 132, tdp: 95, vendor: "intel" },

    // AMD
    { id: "r5_3600", name: "AMD Ryzen 5 3600", score: 68, tdp: 55, vendor: "amd" },
    { id: "r5_5600", name: "AMD Ryzen 5 5600", score: 86, tdp: 55, vendor: "amd" },
    { id: "r5_5600x", name: "AMD Ryzen 5 5600X", score: 90, tdp: 60, vendor: "amd" },
    { id: "r5_7600", name: "AMD Ryzen 5 7600", score: 112, tdp: 60, vendor: "amd" },
    { id: "r5_7600x", name: "AMD Ryzen 5 7600X", score: 118, tdp: 75, vendor: "amd" },
    { id: "r7_5700x", name: "AMD Ryzen 7 5700X", score: 98, tdp: 62, vendor: "amd" },
    { id: "r7_5800x", name: "AMD Ryzen 7 5800X", score: 102, tdp: 82, vendor: "amd" },
    { id: "r7_5800x3d", name: "AMD Ryzen 7 5800X3D", score: 130, tdp: 78, vendor: "amd" },
    { id: "r7_7700x", name: "AMD Ryzen 7 7700X", score: 124, tdp: 85, vendor: "amd" },
    { id: "r7_7800x3d", name: "AMD Ryzen 7 7800X3D", score: 156, tdp: 70, vendor: "amd" },
    { id: "r7_9700x", name: "AMD Ryzen 7 9700X", score: 136, tdp: 72, vendor: "amd" },
    { id: "r7_9800x3d", name: "AMD Ryzen 7 9800X3D", score: 168, tdp: 82, vendor: "amd" },
    { id: "r9_5900x", name: "AMD Ryzen 9 5900X", score: 108, tdp: 95, vendor: "amd" },
    { id: "r9_5950x", name: "AMD Ryzen 9 5950X", score: 112, tdp: 105, vendor: "amd" },
    { id: "r9_7900x", name: "AMD Ryzen 9 7900X", score: 128, tdp: 105, vendor: "amd" },
    { id: "r9_7950x", name: "AMD Ryzen 9 7950X", score: 134, tdp: 115, vendor: "amd" },
    { id: "r9_7950x3d", name: "AMD Ryzen 9 7950X3D", score: 158, tdp: 88, vendor: "amd" },
    { id: "r9_8945hx", name: "AMD Ryzen 9 8945HX", score: 126, tdp: 85, vendor: "amd" },
    { id: "r9_9955hx", name: "AMD Ryzen 9 9955HX", score: 148, tdp: 92, vendor: "amd" },
    { id: "r9_9950x", name: "AMD Ryzen 9 9950X", score: 144, tdp: 120, vendor: "amd" },
    { id: "r9_9950x3d", name: "AMD Ryzen 9 9950X3D", score: 170, tdp: 95, vendor: "amd" }
];
