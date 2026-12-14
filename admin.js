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

const FIELD_LABELS = {
    id: "ID",
    fullname: "F.I.SH",
    region: "Viloyat",
    district: "Tuman",
    category: "Muammo turi",
    status: "Holati",
    phone: "Telefon",
    address: "Manzil",
    description: "Tavsif",
    message: "Xabar",
    date: "Sana"
};

/* ---------- Ma'lumot bilan ishlash ---------- */

function getReports() {
    return JSON.parse(
        localStorage.getItem("mahallaReports")
    ) || [];
}

function saveReports(reports) {
    localStorage.setItem(
        "mahallaReports",
        JSON.stringify(reports)
    );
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

    const text = Object.values(report)
        .filter(v => typeof v === "string" || typeof v === "number")
        .filter(v => !String(v).startsWith("data:"))
        .join(" ")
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
    modalTitle.textContent = "Murojaat #" + (report.id ?? "-");
    modalBody.replaceChildren();

    Object.entries(report).forEach(([key, value]) => {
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

        if (typeof value === "string" && value.startsWith("data:image")) {
            const img = document.createElement("img");
            img.src = value;
            img.alt = "Murojaat rasmi";
            img.className = "detail-image";
            content.appendChild(img);
        } else if (typeof value === "object") {
            content.textContent = JSON.stringify(value);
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

/* ---------- Asosiy chizish ---------- */

function renderDashboard() {
    const reports = getReports();

    document.getElementById("total").textContent =
        reports.length;

    document.getElementById("newCount").textContent =
        reports.filter(r => r.status === "Yangi").length;

    document.getElementById("processCount").textContent =
        reports.filter(r => r.status === "Jarayonda").length;

    document.getElementById("doneCount").textContent =
        reports.filter(r => r.status === "Hal qilindi").length;

    fillSelect(regionFilter, reports.map(r => r.region), "Barcha hududlar");
    fillSelect(categoryFilter, reports.map(r => r.category), "Barcha muammolar");

    const filtered = getFilteredReports(reports);

    reportList.replaceChildren();

    document.getElementById("emptyMessage").hidden =
        reports.length > 0;

    document.getElementById("noResults").hidden =
        reports.length === 0 || filtered.length > 0;

    resultCount.textContent = reports.length > 0
        ? "Ko'rsatilmoqda: " + filtered.length + " / " + reports.length
        : "";

    filtered.forEach(report => {
        const tr = document.createElement("tr");

        tr.append(
            createCell(report.id),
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

        select.addEventListener("change", () => {
            const updated = getReports();
            const target = updated.find(r => r.id === report.id);

            if (target) {
                target.status = select.value;
                saveReports(updated);
                renderDashboard();
            }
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

        deleteButton.addEventListener("click", () => {
            if (!confirm("Murojaatni o'chirmoqchimisiz?")) {
                return;
            }

            const updated = getReports().filter(
                r => r.id !== report.id
            );

            saveReports(updated);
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

renderDashboard();