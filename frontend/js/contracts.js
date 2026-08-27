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
    await fetchContracts();

    // 1. Load Vendors into Dropdown
    async function loadVendorsToDropdown() {
        try {
            const headers = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch('http://127.0.0.1:8000/vendors/', { headers });
            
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
            }
        } catch (error) {
            console.error("Failed to load vendors:", error);
        }
    }

    // 2. Fetch and Display Contracts
    async function fetchContracts() {
        const tableBody = document.getElementById('contractsTableBody');
        if (!tableBody) return;
        
        try {
            const headers = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch('http://127.0.0.1:8000/contracts/', {
                method: 'GET',
                headers: headers
            });

            if (response.ok) {
                const contracts = await response.json();
                tableBody.innerHTML = ''; 
                
                if (contracts.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No contracts found.</td></tr>';
                    return;
                }

                contracts.forEach(contract => {
                    let statusColor = "black";
                    if(contract.status === "Active") statusColor = "green";
                    if(contract.status === "Pending") statusColor = "orange";
                    if(contract.status === "Expired") statusColor = "red";
                    if(contract.status === "Terminated") statusColor = "gray";

                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>#${contract.id}</td>
                        <td>${vendorsMap[contract.vendor_id] || "Vendor #" + contract.vendor_id}</td>
                        <td>${contract.title}</td>
                        <td>${contract.start_date || '-'}</td>
                        <td>${contract.end_date || '-'}</td>
                        <td style="color: ${statusColor}; font-weight: bold;">${contract.status}</td>
                        <td>
                            <button class="action-btn edit-btn" data-id="${contract.id}" title="Edit"><i class="fas fa-edit"></i></button>
                        </td>
                    `;
                    tableBody.appendChild(tr);
                });
                
                attachContractActionListeners();
            } else {
                tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">Failed to load contracts.</td></tr>';
            }
        } catch (error) {
            console.error("Error:", error);
            tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">Backend connection failed.</td></tr>';
        }
    }

    // 3. Action Listeners for Edit
    function attachContractActionListeners() {
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const contractId = e.currentTarget.getAttribute('data-id');
                try {
                    const headers = {};
                    if (token) headers['Authorization'] = `Bearer ${token}`;

                    // Fetch all to find the specific one or use direct edit
                    const response = await fetch('http://127.0.0.1:8000/contracts/', { headers });
                    if (response.ok) {
                        const contracts = await response.json();
                        const contract = contracts.find(c => c.id == contractId);
                        
                        if (contract) {
                            document.getElementById('contractId').value = contract.id;
                            document.getElementById('vendorSelect').value = contract.vendor_id;
                            document.getElementById('contractTitle').value = contract.title;
                            document.getElementById('startDate').value = contract.start_date;
                            document.getElementById('endDate').value = contract.end_date;
                            document.getElementById('contractStatus').value = contract.status;
                            
                            document.querySelector('#addContractModal h2').innerText = "Edit Contract";
                            modal.style.display = "flex";
                        }
                    }
                } catch (error) { console.error(error); }
            });
        });
    }

    const modal = document.getElementById('addContractModal');
    const form = document.getElementById('addContractForm');
    const addContractBtn = document.getElementById('addContractBtn');
    
    if (addContractBtn) {
        addContractBtn.addEventListener('click', () => {
            form.reset();
            document.getElementById('contractId').value = "";
            document.querySelector('#addContractModal h2').innerText = "Add New Contract";
            modal.style.display = "flex";
        });
    }

    const closeBtn = document.getElementById('closeContractModal');
    const cancelBtn = document.getElementById('cancelContractModal');
    
    if (closeBtn) closeBtn.addEventListener('click', () => modal.style.display = "none");
    if (cancelBtn) cancelBtn.addEventListener('click', () => modal.style.display = "none");
    
    // 4. Form Submit (Create or Update)
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault(); 

            const contractId = document.getElementById('contractId').value;
            const contractData = {
                vendor_id: parseInt(document.getElementById('vendorSelect').value),
                title: document.getElementById('contractTitle').value,
                start_date: document.getElementById('startDate').value,
                end_date: document.getElementById('endDate').value,
                status: document.getElementById('contractStatus').value
            };

            const url = contractId ? `http://127.0.0.1:8000/contracts/${contractId}` : 'http://127.0.0.1:8000/contracts/';
            const methodType = contractId ? 'PUT' : 'POST';

            try {
                const headers = { 'Content-Type': 'application/json' };
                if (token) headers['Authorization'] = `Bearer ${token}`;

                const response = await fetch(url, {
                    method: methodType,
                    headers: headers,
                    body: JSON.stringify(contractData)
                });

                if (response.ok) {
                    modal.style.display = "none"; 
                    form.reset(); 
                    fetchContracts(); 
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