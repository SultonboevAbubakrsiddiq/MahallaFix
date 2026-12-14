
const reportList = document.getElementById("reportList");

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

    reportList.replaceChildren();

    document.getElementById("emptyMessage").hidden =
        reports.length > 0;

    reports.forEach(report => {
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
        const deleteButton = document.createElement("button");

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

        actionCell.appendChild(deleteButton);
        tr.appendChild(actionCell);

        reportList.appendChild(tr);
    });
}

renderDashboard();
