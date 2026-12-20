(function () {
    const input = document.getElementById("hardware-search-input");
    const resultsEl = document.getElementById("hardware-search-results");

    if (!input || !resultsEl) {
        return;
    }

    const groups = [
        { key: "gpu", label: "EKRAN KARTI", kind: "GPU", selectId: "gpu", source: GPU_DATABASE },
        { key: "cpu", label: "İŞLEMCİ", kind: "CPU", selectId: "cpu", source: CPU_DATABASE },
        { key: "game", label: "OYUN", kind: "OYUN", selectId: "game", source: GAME_DATABASE }
    ];

    let flatResults = [];
    let activeIndex = -1;

    function fold(text) {
        return String(text || "")
            .toLowerCase()
            .replace(/ı/g, "i")
            .replace(/İ/g, "i")
            .replace(/ö/g, "o")
            .replace(/ü/g, "u")
            .replace(/ş/g, "s")
            .replace(/ğ/g, "g")
            .replace(/ç/g, "c")
            .replace(/[\s\-_.]+/g, "");
    }

    function matches(item, query) {
        const needle = fold(query);
        if (!needle) {
            return false;
        }
        return fold(item.name).includes(needle)
            || fold(item.id).includes(needle)
            || (item.aliases || []).some(alias => fold(alias).includes(needle));
    }

    function hideResults() {
        resultsEl.hidden = true;
        resultsEl.innerHTML = "";
        flatResults = [];
        activeIndex = -1;
    }

    function applyChoice(entry) {
        const select = document.getElementById(entry.selectId);
        if (!select) {
            return;
        }
        select.value = entry.id;
        if (typeof runCalculator === "function") {
            runCalculator();
        }
        input.value = entry.name;
        hideResults();
        const calculator = document.getElementById("calculator");
        if (calculator) {
            calculator.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    function setActive(index) {
        const buttons = resultsEl.querySelectorAll(".hardware-search-item");
        buttons.forEach(function (button, i) {
            button.classList.toggle("is-active", i === index);
        });
        if (buttons[index]) {
            buttons[index].scrollIntoView({ block: "nearest" });
        }
        activeIndex = index;
    }

    function render(query) {
        const needle = query.trim();
        if (!needle) {
            hideResults();
            return;
        }

        resultsEl.innerHTML = "";
        flatResults = [];

        groups.forEach(function (group) {
            const hits = group.source
                .filter(item => matches(item, needle))
                .slice(0, 10);

            if (!hits.length) {
                return;
            }

            const section = document.createElement("div");
            section.className = "hardware-search-group";

            const title = document.createElement("div");
            title.className = "hardware-search-group-title";
            title.textContent = group.label;
            section.appendChild(title);

            hits.forEach(function (item) {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "hardware-search-item";

                const nameSpan = document.createElement("span");
                nameSpan.className = "hardware-search-name";
                nameSpan.textContent = item.name;

                const kindSpan = document.createElement("span");
                kindSpan.className = `hardware-search-kind kind-${group.key}`;
                kindSpan.textContent = group.kind;

                button.appendChild(nameSpan);
                button.appendChild(kindSpan);

                const entry = {
                    id: item.id,
                    name: item.name,
                    selectId: group.selectId
                };

                button.addEventListener("click", function () {
                    applyChoice(entry);
                });

                section.appendChild(button);
                flatResults.push(entry);
            });

            resultsEl.appendChild(section);
        });

        if (!flatResults.length) {
            const empty = document.createElement("div");
            empty.className = "hardware-search-empty";
            empty.textContent = "Eşleşen ekran kartı, işlemci veya oyun bulunamadı.";
            resultsEl.appendChild(empty);
        }

        resultsEl.hidden = false;
        activeIndex = flatResults.length ? 0 : -1;
        setActive(activeIndex);
    }

    input.addEventListener("input", function () {
        render(input.value);
    });

    input.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            hideResults();
            input.blur();
            return;
        }
        if (resultsEl.hidden || !flatResults.length) {
            return;
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((activeIndex + 1) % flatResults.length);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((activeIndex - 1 + flatResults.length) % flatResults.length);
        } else if (event.key === "Enter" && activeIndex >= 0) {
            event.preventDefault();
            applyChoice(flatResults[activeIndex]);
        }
    });

    // Global "/" kısayolu ile hızlı arama
    document.addEventListener("keydown", function (event) {
        const tag = (event.target && event.target.tagName) || "";
        if (event.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
            event.preventDefault();
            input.focus();
            input.select();
        }
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".hardware-search")) {
            hideResults();
        }
    });
}());
