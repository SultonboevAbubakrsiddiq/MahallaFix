
const reportForm = document.getElementById("reportForm");

reportForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const formData = new FormData(reportForm);

    const report = {
        id: "MF-" + Date.now(),
        fullname: formData.get("fullname"),
        phone: formData.get("phone"),
        region: formData.get("region"),
        district: formData.get("district"),
        mahalla: formData.get("mahalla"),
        category: formData.get("category"),
        description: formData.get("description"),
        status: "Yangi",
        date: new Date().toLocaleDateString("uz-UZ")
    };

    let reports = JSON.parse(
        localStorage.getItem("mahallaReports")
    ) || [];

    reports.push(report);

    localStorage.setItem(
        "mahallaReports",
        JSON.stringify(reports)
    );

    document.getElementById("result").innerHTML = `
        <div class="alert alert-success">
            <h5>Murojaatingiz qabul qilindi!</h5>
            <p>Murojaat ID: <b>${report.id}</b></p>
            <p>Holati: Yangi</p>
        </div>
    `;

    reportForm.reset();
});
