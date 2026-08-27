document.addEventListener("DOMContentLoaded", async function() {
    
    const token = localStorage.getItem('access_token');
    
    const logoutButton = document.getElementById('logoutBtn');
    if (logoutButton) {
        logoutButton.addEventListener('click', function() {
            localStorage.removeItem('access_token');
            window.location.href = "login.html";
        });
    }

    await fetchReliabilityData();

    async function fetchReliabilityData() {
        const tableBody = document.getElementById('reliabilityTableBody');
        if (!tableBody) return;
        
        try {
            const headers = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch('http://127.0.0.1:8000/reliability/', {
                method: 'GET',
                headers: headers
            });

            if (response.ok) {
                const data = await response.json();
                tableBody.innerHTML = ''; 
                
                if (data.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No reliability records found.</td></tr>';
                    return;
                }

                data.forEach(item => {
                    let statusColor = "black";
                    if(item.performance_status === "Highly Reliable") statusColor = "green";
                    if(item.performance_status === "Moderate") statusColor = "orange";
                    if(item.performance_status === "At Risk") statusColor = "red";
                    if(item.performance_status === "Excellent") statusColor = "blue";

                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>#${item.vendor_id}</td>
                        <td>${item.vendor_name}</td>
                        <td>${item.total_orders}</td>
                        <td style="font-weight: bold;">${item.reliability_score}%</td>
                        <td style="color: ${statusColor}; font-weight: bold;">${item.performance_status}</td>
                    `;
                    tableBody.appendChild(tr);
                });
            } else {
                tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Failed to load reliability data.</td></tr>';
            }
        } catch (error) {
            console.error("Error:", error);
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Backend connection failed.</td></tr>';
        }
    }
});