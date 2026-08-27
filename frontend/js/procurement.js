document.addEventListener("DOMContentLoaded", async function() {
    
    let vendorsMap = {}; 
    const token = localStorage.getItem('access_token');
    
    const logoutButton = document.getElementById('logoutBtn');
    if (logoutButton) {
        logoutButton.addEventListener('click', function() {
            localStorage.removeItem('access_token');
            window.location.href = "login.html";
        });
    }

    await loadVendorsToDropdown();
    await fetchOrders();

    // 1. Load Vendors into Dropdown
    async function loadVendorsToDropdown() {
        try {
            const headers = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch('http://127.0.0.1:8000/vendors/', {
                headers: headers
            });
            
            if (response.ok) {
                const vendors = await response.json();
                const vendorSelect = document.getElementById('vendorSelect');
                
                if (vendorSelect) {
                    vendorSelect.innerHTML = '<option value="">-- Select a Vendor --</option>';
                    
                    vendors.forEach(vendor => {
                        const option = document.createElement('option');
                        option.value = vendor.id; 
                        option.textContent = vendor.name; 
                        vendorSelect.appendChild(option);
                        
                        vendorsMap[vendor.id] = vendor.name; 
                    });
                }
            } else {
                console.error("Failed to fetch vendors list, status:", response.status);
            }
        } catch (error) {
            console.error("Failed to load vendors:", error);
        }
    }

    // 2. Fetch and Display Purchase Orders
    async function fetchOrders() {
        const tableBody = document.getElementById('ordersTableBody');
        if (!tableBody) return;
        
        try {
            const headers = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch('http://127.0.0.1:8000/procurement/', {
                method: 'GET',
                headers: headers
            });

            if (response.ok) {
                const orders = await response.json();
                tableBody.innerHTML = ''; 
                
                if (orders.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No purchase orders found.</td></tr>';
                    return;
                }

                orders.forEach(order => {
                    let statusColor = "black";
                    if(order.status === "Approved") statusColor = "green";
                    if(order.status === "Pending") statusColor = "orange";
                    if(order.status === "Cancelled") statusColor = "red";
                    if(order.status === "Delivered") statusColor = "blue";

                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>#${order.id}</td>
                        <td>${vendorsMap[order.vendor_id] || "Vendor #" + order.vendor_id}</td>
                        <td>${order.item_name}</td>
                        <td>₹${order.budget}</td> 
                        <td style="color: ${statusColor}; font-weight: bold;">${order.status}</td>
                        <td>
                            <button class="action-btn edit-btn" data-id="${order.id}" title="Edit"><i class="fas fa-edit"></i></button>
                            <button class="action-btn delete-btn" data-id="${order.id}" title="Delete"><i class="fas fa-trash"></i></button>
                        </td>
                    `;
                    tableBody.appendChild(tr);
                });
                
                attachOrderActionListeners();
            } else {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: red;">Failed to load orders.</td></tr>';
            }
        } catch (error) {
            console.error("Error:", error);
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: red;">Backend connection failed.</td></tr>';
        }
    }

    // 3. Action Listeners for Edit and Delete
    function attachOrderActionListeners() {
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const orderId = e.currentTarget.getAttribute('data-id');
                if (confirm("Are you sure you want to delete this order?")) {
                    try {
                        const headers = {};
                        if (token) headers['Authorization'] = `Bearer ${token}`;

                        const response = await fetch(`http://127.0.0.1:8000/procurement/${orderId}`, {
                            method: 'DELETE',
                            headers: headers
                        });
                        if (response.ok) fetchOrders();
                    } catch (error) { console.error(error); }
                }
            });
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const orderId = e.currentTarget.getAttribute('data-id');
                try {
                    const headers = {};
                    if (token) headers['Authorization'] = `Bearer ${token}`;

                    const response = await fetch(`http://127.0.0.1:8000/procurement/${orderId}`, {
                        headers: headers
                    });
                    if (response.ok) {
                        const order = await response.json();
                        document.getElementById('orderId').value = order.id;
                        document.getElementById('vendorSelect').value = order.vendor_id;
                        document.getElementById('itemName').value = order.item_name;
                        document.getElementById('totalCost').value = order.budget; 
                        
                        if(document.getElementById('quantity') && order.quantity) {
                            document.getElementById('quantity').value = order.quantity;
                        }
                        
                        document.getElementById('orderStatus').value = order.status;
                        
                        document.querySelector('#addOrderModal h2').innerText = "Edit Order";
                        modal.style.display = "flex";
                    }
                } catch (error) { console.error(error); }
            });
        });
    }

    const modal = document.getElementById('addOrderModal');
    const form = document.getElementById('addOrderForm');
    const addOrderBtn = document.getElementById('addOrderBtn');
    
    if (addOrderBtn) {
        addOrderBtn.addEventListener('click', () => {
            form.reset();
            document.getElementById('orderId').value = "";
            document.querySelector('#addOrderModal h2').innerText = "Create Purchase Order";
            modal.style.display = "flex";
        });
    }

    const closeBtn = document.getElementById('closeOrderModal');
    const cancelBtn = document.getElementById('cancelOrderModal');
    
    if (closeBtn) closeBtn.addEventListener('click', () => modal.style.display = "none");
    if (cancelBtn) cancelBtn.addEventListener('click', () => modal.style.display = "none");
    
    // 4. Form Submit (Create or Update)
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault(); 

            const orderId = document.getElementById('orderId').value;
            const orderData = {
                vendor_id: parseInt(document.getElementById('vendorSelect').value),
                item_name: document.getElementById('itemName').value,
                quantity: parseInt(document.getElementById('quantity').value || 1), 
                budget: parseFloat(document.getElementById('totalCost').value), 
                status: document.getElementById('orderStatus').value
            };

            const url = orderId ? `http://127.0.0.1:8000/procurement/${orderId}` : 'http://127.0.0.1:8000/procurement/';
            const methodType = orderId ? 'PUT' : 'POST';

            try {
                const headers = { 'Content-Type': 'application/json' };
                if (token) headers['Authorization'] = `Bearer ${token}`;

                const response = await fetch(url, {
                    method: methodType,
                    headers: headers,
                    body: JSON.stringify(orderData)
                });

                if (response.ok) {
                    modal.style.display = "none"; 
                    form.reset(); 
                    fetchOrders(); 
                } else {
                    const data = await response.json();
                    alert("Error: " + JSON.stringify(data));
                }
            } catch (error) {
                console.error("Error:", error);
            }
        });
    }
});