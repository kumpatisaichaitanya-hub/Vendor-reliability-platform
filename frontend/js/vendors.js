document.addEventListener("DOMContentLoaded", function () {
    const API_URL = "http://localhost:8000/vendors/";;
    const tableBody = document.getElementById("vendor-table-body");
    const addVendorForm = document.getElementById("add-vendor-form");

    // Fetch and display vendors
    async function loadVendors() {
        try {
            const response = await fetch(API_URL);
            const vendors = await response.json();
            tableBody.innerHTML = "";

            vendors.forEach(vendor => {
                const tr = document.createElement("tr");
                
                let statusClass = "status-pending";
                if (vendor.status === "Approved") statusClass = "status-approved";
                if (vendor.status === "Rejected") statusClass = "status-rejected";

                tr.innerHTML = `
                    <td>${vendor.name}</td>
                    <td>${vendor.email}</td>
                    <td>${vendor.phone}</td>
                    <td>${vendor.service_type}</td>
                    <td class="${statusClass}">${vendor.status}</td>
                    <td>
                        ${vendor.status === 'Pending' ? `<button class="btn btn-approve" onclick="updateStatus(${vendor.id}, 'Approved')">Approve</button>
                        <button class="btn btn-reject" onclick="updateStatus(${vendor.id}, 'Rejected')">Reject</button>` : ''}
                        <button class="btn btn-delete" onclick="deleteVendor(${vendor.id})">Delete</button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        } catch (error) {
            console.error("Error loading vendors:", error);
        }
    }

    // Add new vendor
    addVendorForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const newVendor = {
            name: document.getElementById("v-name").value,
            email: document.getElementById("v-email").value,
            phone: document.getElementById("v-phone").value,
            service_type: document.getElementById("v-service").value
        };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newVendor)
            });

            if (response.ok) {
                alert("Vendor added successfully!");
                addVendorForm.reset();
                loadVendors();
            } else {
                const err = await response.json();
                alert("Error: " + err.detail);
            }
        } catch (error) {
            console.error("Error adding vendor:", error);
        }
    });

    // Make functions globally available for inline onclick handlers
    window.updateStatus = async function (id, status) {
        try {
            const response = await fetch(`${API_URL}${id}/status?status=${status}`, {
                method: "PUT"
            });
            if (response.ok) {
                loadVendors();
            }
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    window.deleteVendor = async function (id) {
        if (!confirm("Are you sure you want to delete this vendor?")) return;
        
        try {
            const response = await fetch(`${API_URL}${id}`, {
                method: "DELETE"
            });
            if (response.ok) {
                loadVendors();
            }
        } catch (error) {
            console.error("Error deleting vendor:", error);
        }
    };

    // Initial load
    loadVendors();
});