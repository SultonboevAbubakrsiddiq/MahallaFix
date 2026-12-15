const STATUS_COLORS = {
    "Yangi": "#f0a32e",
    "Jarayonda": "#8958d7",
    "Hal qilindi": "#22b879"
};

const reportList = document.getElementById("reportList");

const searchInput = document.getElementById("searchInput");
const regionFilter = document.getElementById("regionFilter");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const resetButton = document.getElementById("resetFilters");
const resultCount = document.getElementById("resultCount");

const detailModal = document.getElementById("detailModal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");

const FIELD_ORDER = [
    "id", "fullname", "phone", "region", "district", "mahalla",
    "category", "description", "status", "created_at"
];

const FIELD_LABELS = {
    id: "ID",
    fullname: "F.I.SH",
    phone: "Telefon",
    region: "Viloyat",
    district: "Tuman",
    mahalla: "Mahalla",
    category: "Muammo turi",
    description: "Tavsif",
    status: "Holati",
    created_at: "Yuborilgan vaqt"
};

let allReports = [];
let loaded = false;

/* ---------- Ma'lumot bilan ishlash (Supabase) ---------- */

function formatId(id) {
    return "MF-" + id;
}

async function loadReports() {
    try {
        allReports = await sb("reports?select=*&order=created_at.desc") || [];
        loaded = true;
    } catch (error) {
        console.error(error);
        resultCount.textContent =
            "Ma'lumotlarni yuklab bo'lmadi. Internetni tekshiring.";
        return;
    }

    renderDashboard();
}

function createCell(value) {
    const td = document.createElement("td");
    td.textContent = value || "-";
    return td;
}

/* ---------- Filtrlash ---------- */

function matchesSearch(report, query) {
    if (!query) {
        return true;
    }

    const text = (formatId(report.id) + " " +
        Object.values(report)
            .filter(v => typeof v === "string" || typeof v === "number")
            .join(" "))
        .toLowerCase();

    return text.includes(query);
}

function getFilteredReports(reports) {
    const query = searchInput.value.trim().toLowerCase();

    return reports.filter(report =>
        matchesSearch(report, query) &&
        (!regionFilter.value || report.region === regionFilter.value) &&
        (!categoryFilter.value || report.category === categoryFilter.value) &&
        (!statusFilter.value || (report.status || "Yangi") === statusFilter.value)
    );
}

function fillSelect(select, values, placeholder) {
    const current = select.value;
    const unique = [...new Set(values.filter(Boolean))].sort();

    select.replaceChildren();

    const first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    select.appendChild(first);

    unique.forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.appendChild(option);
    });

    select.value = unique.includes(current) ? current : "";
}

/* ---------- Modal oyna ---------- */

function openModal(report) {
    modalTitle.textContent = "Murojaat " + formatId(report.id);
    modalBody.replaceChildren();

    FIELD_ORDER.forEach(key => {
        const value = report[key];

        if (value === null || value === undefined || value === "") {
            return;
        }

        const row = document.createElement("div");
        row.className = "detail-row";

        const label = document.createElement("span");
        label.className = "detail-label";
        label.textContent = FIELD_LABELS[key] || key;

        const content = document.createElement("div");
        content.className = "detail-value";

        if (key === "id") {
            content.textContent = formatId(value);
        } else if (key === "created_at") {
            content.textContent = new Date(value).toLocaleString("uz-UZ");
        } else {
            content.textContent = value;
        }

        row.append(label, content);
        modalBody.appendChild(row);
    });

    detailModal.hidden = false;
    document.body.style.overflow = "hidden";
}

function closeModal() {
    detailModal.hidden = true;
    document.body.style.overflow = "";
}

document.getElementById("modalClose").addEventListener("click", closeModal);

detailModal.addEventListener("click", event => {
    if (event.target === detailModal) {
        closeModal();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !detailModal.hidden) {
        closeModal();
    }
});

/* ---------- Grafiklar ---------- */

function renderStatusChart(reports) {
    const donut = document.getElementById("statusDonut");
    const legend = document.getElementById("statusLegend");

    donut.replaceChildren();
    legend.replaceChildren();

    const statuses = Object.keys(STATUS_COLORS);
    const counts = statuses.map(s =>
        reports.filter(r => (r.status || "Yangi") === s).length
    );
    const total = reports.length;

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 120 120");

    const radius = 48;
    const circumference = 2 * Math.PI * radius;

    function makeCircle(color, length, offset) {
        const c = document.createElementNS(ns, "circle");
        c.setAttribute("cx", "60");
        c.setAttribute("cy", "60");
        c.setAttribute("r", radius);
        c.setAttribute("fill", "none");
        c.setAttribute("stroke", color);
        c.setAttribute("stroke-width", "14");
        c.setAttribute("stroke-dasharray", length + " " + (circumference - length));
        c.setAttribute("stroke-dashoffset", -offset);
        c.setAttribute("transform", "rotate(-90 60 60)");
        return c;
    }

    svg.appendChild(makeCircle("#eef2f8", circumference, 0));

    let offset = 0;

    if (total > 0) {
        counts.forEach((count, i) => {
            if (count === 0) {
                return;
            }

            const length = (count / total) * circumference;
            svg.appendChild(makeCircle(STATUS_COLORS[statuses[i]], length, offset));
            offset += length;
        });
    }

    const number = document.createElementNS(ns, "text");
    number.setAttribute("x", "60");
    number.setAttribute("y", "62");
    number.setAttribute("text-anchor", "middle");
    number.setAttribute("class", "donut-number");
    number.textContent = total;

    const caption = document.createElementNS(ns, "text");
    caption.setAttribute("x", "60");
    caption.setAttribute("y", "77");
    caption.setAttribute("text-anchor", "middle");
    caption.setAttribute("class", "donut-caption");
    caption.textContent = "murojaat";

    svg.append(number, caption);
    donut.appendChild(svg);

    statuses.forEach((status, i) => {
        const li = document.createElement("li");

        const dot = document.createElement("span");
        dot.className = "legend-dot";
        dot.style.background = STATUS_COLORS[status];

        const name = document.createElement("span");
        name.className = "legend-name";
        name.textContent = status;

        const value = document.createElement("strong");
        const percent = total ? Math.round((counts[i] / total) * 100) : 0;
        value.textContent = counts[i] + " (" + percent + "%)";

        li.append(dot, name, value);
        legend.appendChild(li);
    });
}

function renderRegionChart(reports) {
    const box = document.getElementById("regionBars");
    box.replaceChildren();

    const counts = {};

    reports.forEach(r => {
        const region = r.region || "Noma'lum";
        counts[region] = (counts[region] || 0) + 1;
    });

    const top = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);

    if (top.length === 0) {
        const empty = document.createElement("p");
        empty.className = "chart-empty";
        empty.textContent = "Ma'lumot yo'q. Murojaatlar kelganda grafik shu yerda chiqadi.";
        box.appendChild(empty);
        return;
    }

    const max = top[0][1];

    top.forEach(([region, count]) => {
        const row = document.createElement("div");
        row.className = "bar-row";

        const label = document.createElement("span");
        label.className = "bar-label";
        label.textContent = region;

        const track = document.createElement("div");
        track.className = "bar-track";

        const fill = document.createElement("div");
        fill.className = "bar-fill";
        fill.style.width = (count / max) * 100 + "%";
        track.appendChild(fill);

        const value = document.createElement("strong");
        value.className = "bar-value";
        value.textContent = count;

        row.append(label, track, value);
        box.appendChild(row);
    });
}

/* ---------- Asosiy chizish ---------- */

function renderDashboard() {
    const reports = allReports;

    document.getElementById("total").textContent =
        reports.length;

    document.getElementById("newCount").textContent =
        reports.filter(r => (r.status || "Yangi") === "Yangi").length;

    document.getElementById("processCount").textContent =
        reports.filter(r => r.status === "Jarayonda").length;

    document.getElementById("doneCount").textContent =
        reports.filter(r => r.status === "Hal qilindi").length;

    fillSelect(regionFilter, reports.map(r => r.region), "Barcha hududlar");
    fillSelect(categoryFilter, reports.map(r => r.category), "Barcha muammolar");

    renderStatusChart(reports);
    renderRegionChart(reports);

    const filtered = getFilteredReports(reports);

    reportList.replaceChildren();

    document.getElementById("emptyMessage").hidden =
        !loaded || reports.length > 0;

    document.getElementById("noResults").hidden =
        reports.length === 0 || filtered.length > 0;

    resultCount.textContent = reports.length > 0
        ? "Ko'rsatilmoqda: " + filtered.length + " / " + reports.length
        : "";

    filtered.forEach(report => {
        const tr = document.createElement("tr");

        tr.append(
            createCell(formatId(report.id)),
            createCell(report.fullname),
            createCell(report.region + ", " + report.district),
            createCell(report.category)
        );

        const statusCell = document.createElement("td");
        const select = document.createElement("select");

        select.className = "form-select form-select-sm";

        ["Yangi", "Jarayonda", "Hal qilindi"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            select.appendChild(option);
        });

        select.value = report.status || "Yangi";

        select.addEventListener("change", async () => {
            select.disabled = true;

            try {
                await sb("reports?id=eq." + report.id, {
                    method: "PATCH",
                    body: JSON.stringify({ status: select.value })
                });

                report.status = select.value;
            } catch (error) {
                console.error(error);
                alert("Holatni o'zgartirib bo'lmadi. Qayta urinib ko'ring.");
            }

            renderDashboard();
        });

        statusCell.appendChild(select);
        tr.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "row-actions";

        const viewButton = document.createElement("button");
        viewButton.type = "button";
        viewButton.textContent = "Ko'rish";
        viewButton.className = "btn btn-view btn-sm";
        viewButton.addEventListener("click", () => openModal(report));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "O'chirish";
        deleteButton.className = "btn btn-danger btn-sm";

        deleteButton.addEventListener("click", async () => {
            if (!confirm("Murojaatni o'chirmoqchimisiz?")) {
                return;
            }

            deleteButton.disabled = true;

            try {
                await sb("reports?id=eq." + report.id, { method: "DELETE" });
                allReports = allReports.filter(r => r.id !== report.id);
            } catch (error) {
                console.error(error);
                alert("O'chirib bo'lmadi. Qayta urinib ko'ring.");
            }

            renderDashboard();
        });

        actions.append(viewButton, deleteButton);
        actionCell.appendChild(actions);
        tr.appendChild(actionCell);

        reportList.appendChild(tr);
    });
}

/* ---------- Hodisalar ---------- */

searchInput.addEventListener("input", renderDashboard);
regionFilter.addEventListener("change", renderDashboard);
categoryFilter.addEventListener("change", renderDashboard);
statusFilter.addEventListener("change", renderDashboard);

resetButton.addEventListener("click", () => {
    searchInput.value = "";
    regionFilter.value = "";
    categoryFilter.value = "";
    statusFilter.value = "";
    renderDashboard();
});

/* ---------- Ishga tushirish ---------- */

loadReports();

/* Har 20 soniyada yangi murojaatlarni avtomatik olib turadi */
setInterval(() => {
    const busy =
        document.hidden ||
        !detailModal.hidden ||
        (document.activeElement && document.activeElement.tagName === "SELECT");

    if (!busy) {
        loadReports();
    }
}, 20000);