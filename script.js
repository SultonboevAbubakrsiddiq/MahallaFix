const reportForm = document.getElementById("reportForm");
const resultBox = document.getElementById("result");

reportForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = new FormData(reportForm);
    const submitButton = reportForm.querySelector('button[type="submit"]');
    const originalHtml = submitButton.innerHTML;

    const report = {
        fullname: formData.get("fullname").trim(),
        phone: formData.get("phone").trim(),
        region: formData.get("region").trim(),
        district: formData.get("district").trim(),
        mahalla: formData.get("mahalla").trim(),
        category: formData.get("category"),
        description: formData.get("description").trim()
    };

    submitButton.disabled = true;
    submitButton.textContent = "Yuborilmoqda...";
    resultBox.replaceChildren();

    try {
        const saved = await sb("reports", {
            method: "POST",
            headers: { "Prefer": "return=representation" },
            body: JSON.stringify(report)
        });

        const reportId = "MF-" + saved[0].id;

        resultBox.innerHTML = `
            <div class="alert alert-success">
                <h5>Murojaatingiz qabul qilindi!</h5>
                <p>Murojaat ID: <b>${reportId}</b></p>
                <p>Holati: Yangi</p>
            </div>
        `;

        reportForm.reset();
    } catch (error) {
        console.error(error);

        resultBox.innerHTML = `
            <div class="alert alert-danger">
                Murojaatni yuborib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.
            </div>
        `;
    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = originalHtml;
    }
});