document.addEventListener("DOMContentLoaded", async function() {
    const token = localStorage.getItem('access_token');
    
    const logoutButton = document.getElementById('logoutBtn');
    if (logoutButton) {
        logoutButton.addEventListener('click', function() {
            localStorage.removeItem('access_token');
            window.location.href = "login.html";
        });
    }

    try {
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        // 1. Fetch counts for summary cards
        const [vendorsRes, procurementRes, contractsRes] = await Promise.all([
            fetch('http://127.0.0.1:8000/vendors/', { headers }),
            fetch('http://127.0.0.1:8000/procurement/', { headers }),
            fetch('http://127.0.0.1:8000/contracts/', { headers })
        ]);

        if (vendorsRes.ok) {
            const vendors = await vendorsRes.json();
            const el = document.getElementById('totalVendors');
            if (el) el.textContent = vendors.length;
        }

        if (procurementRes.ok) {
            const orders = await procurementRes.json();
            const el = document.getElementById('totalOrders');
            if (el) el.textContent = orders.length;

            // 2. Populate Recent Orders Table
            const recentTable = document.getElementById('recentOrdersTable');
            if (recentTable) {
                recentTable.innerHTML = '';
                if (orders.length === 0) {
                    recentTable.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 15px;">No recent orders found.</td></tr>';
                } else {
                    orders.slice(-5).reverse().forEach(order => {
                        const tr = document.createElement('tr');
                        tr.style.borderBottom = "1px solid #eee";
                        tr.innerHTML = `
                            <td style="padding: 12px;">#${order.id}</td>
                            <td style="padding: 12px;">#${order.vendor_id}</td>
                            <td style="padding: 12px;">${order.item_name}</td>
                            <td style="padding: 12px;">${order.quantity}</td>
                            <td style="padding: 12px; font-weight: bold; color: ${order.status === 'Delivered' ? 'green' : 'orange'};">${order.status}</td>
                        `;
                        recentTable.appendChild(tr);
                    });
                }
            }
        }

        if (contractsRes.ok) {
            const contracts = await contractsRes.json();
            const activeContracts = contracts.filter(c => c.status === 'Active').length;
            const el = document.getElementById('totalContracts');
            if (el) el.textContent = activeContracts;
        }

    } catch (error) {
        console.error("Failed to load dashboard data:", error);
        const recentTable = document.getElementById('recentOrdersTable');
        if (recentTable) {
            recentTable.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red; padding: 15px;">Failed to load orders.</td></tr>';
        }
    }
});