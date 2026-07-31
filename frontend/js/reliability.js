document.addEventListener("DOMContentLoaded", async function () {
    const tableBody = document.getElementById("reliability-table-body");

    try {
       
        const response = await fetch("http://127.0.0.1:8000/vendors/");
        if (!response.ok) throw new Error("Failed to fetch vendors");
        
        const vendors = await response.json();

        
        tableBody.innerHTML = "";

       
        vendors.forEach(vendor => {
        
            const deliveryRate = Math.floor(Math.random() * (100 - 70 + 1)) + 70; // 70 to 100
            const qualityScore = (Math.random() * (10 - 6) + 6).toFixed(1); // 6.0 to 10.0
            
            let status = "";
            let statusClass = "";

            if (deliveryRate >= 90 && qualityScore >= 8.5) {
                status = "Excellent";
                statusClass = "rating-good";
            } else if (deliveryRate >= 80 && qualityScore >= 7.0) {
                status = "Good";
                statusClass = "rating-avg";
            } else {
                status = "Needs Improvement";
                statusClass = "rating-poor";
            }

            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${vendor.name}</td>
                <td>${vendor.email}</td>
                <td>${deliveryRate}%</td>
                <td>${qualityScore}</td>
                <td class="${statusClass}">${status}</td>
            `;
            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Error:", error);
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:red;">Failed to load data. Is the backend running?</td></tr>`;
    }
});