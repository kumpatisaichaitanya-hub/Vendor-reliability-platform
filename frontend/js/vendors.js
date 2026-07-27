document.addEventListener("DOMContentLoaded", async function() {
    
    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    document.getElementById('logoutBtn').addEventListener('click', function() {
        localStorage.removeItem('access_token');
        window.location.href = "login.html";
    });

    await fetchVendors();

    async function fetchVendors() {
        const tableBody = document.getElementById('vendorsTableBody');
        
        try {
            const response = await fetch('http://127.0.0.1:8000/vendors/', {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const vendors = await response.json();
                tableBody.innerHTML = ''; 
                
                if (vendors.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No vendors found. Please add a vendor.</td></tr>';
                    return;
                }

                vendors.forEach(vendor => {
                    let riskClass = "risk-low";
                    if(vendor.risk_level === "Medium") riskClass = "risk-medium";
                    if(vendor.risk_level === "High") riskClass = "risk-high";

                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>#${vendor.id}</td>
                        <td>${vendor.name}</td>
                        <td>${vendor.email}</td>
                        <td>${vendor.category || "N/A"}</td>
                        <td class="${riskClass}">${vendor.risk_level || "Low"}</td>
                        <td>
                           
                            <button class="action-btn edit-btn" data-id="${vendor.id}" title="Edit"><i class="fas fa-edit"></i></button>
                            <button class="action-btn delete-btn" data-id="${vendor.id}" title="Delete"><i class="fas fa-trash"></i></button>
                        </td>
                    `;
                    tableBody.appendChild(tr);
                });

               
                attachActionListeners();
            } else {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: red;">Failed to load vendors.</td></tr>';
            }
        } catch (error) {
            console.error("Error:", error);
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: red;">Server connection error.</td></tr>';
        }
    }

    // ==========================================
    // Edit & Delete Buttons Logic
    // ==========================================
    function attachActionListeners() {
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const vendorId = e.currentTarget.getAttribute('data-id');
               
                if (confirm("Are you sure you want to delete this vendor?")) {
                    try {
                        const response = await fetch(`http://127.0.0.1:8000/vendors/${vendorId}`, {
                            method: 'DELETE',
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                        
                        if (response.ok) {
                            fetchVendors(); 
                        } else {
                            alert("Failed to delete vendor.");
                        }
                    } catch (error) {
                        console.error("Error:", error);
                    }
                }
            });
        });

       
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const vendorId = e.currentTarget.getAttribute('data-id');
                
                try {
           
                    const response = await fetch(`http://127.0.0.1:8000/vendors/${vendorId}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    
                    if (response.ok) {
                        const vendor = await response.json();
                        
                    
                        document.getElementById('vendorId').value = vendor.id; // Hidden ID
                        document.getElementById('vendorName').value = vendor.name;
                        document.getElementById('contactPerson').value = vendor.contact_person;
                        document.getElementById('email').value = vendor.email;
                        document.getElementById('phone').value = vendor.phone;
                        document.getElementById('category').value = vendor.category;
                        document.getElementById('riskLevel').value = vendor.risk_level;
                        
                 
                        document.querySelector('#addVendorModal h2').innerText = "Edit Vendor";
                        modal.style.display = "flex"; 
                    }
                } catch (error) {
                    console.error("Error:", error);
                }
            });
        });
    }

    // ==========================================
    // Modal & Save Logic (Create & Update)
    // ==========================================
    const modal = document.getElementById('addVendorModal');
    const form = document.getElementById('addVendorForm');
    
    
    document.getElementById('addVendorBtn').addEventListener('click', () => {
        form.reset();
        document.getElementById('vendorId').value = ""; // ID క్లియర్ చేయడం
        document.querySelector('#addVendorModal h2').innerText = "Add New Vendor";
        modal.style.display = "flex";
    });

    document.getElementById('closeModal').addEventListener('click', () => modal.style.display = "none");
    document.getElementById('cancelModal').addEventListener('click', () => modal.style.display = "none");
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault(); 

        const vendorId = document.getElementById('vendorId').value;
        const vendorData = {
            name: document.getElementById('vendorName').value,
            contact_person: document.getElementById('contactPerson').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            category: document.getElementById('category').value,
            risk_level: document.getElementById('riskLevel').value
        };

        
        const url = vendorId ? `http://127.0.0.1:8000/vendors/${vendorId}` : 'http://127.0.0.1:8000/vendors/';
        const methodType = vendorId ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: methodType,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(vendorData)
            });

            if (response.ok) {
                modal.style.display = "none"; 
                form.reset(); 
                fetchVendors(); 
            } else {
                const data = await response.json();
                console.log("Error Data:", data);
                alert("Failed to save vendor. Check console for details.");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Server Error! Is backend running?");
        }
    });
});