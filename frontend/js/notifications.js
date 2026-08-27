document.addEventListener("DOMContentLoaded", async function () {
    const API_URL = "http://127.0.0.1:8000/communications/";
    const vendorsURL = "http://127.0.0.1:8000/vendors/";
    
    const tableBody = document.getElementById("notifications-table-body");
    const notificationForm = document.getElementById("notification-form");
    const vendorSelect = document.getElementById("msg-vendor-id");

    // Load vendors into dropdown
    async function loadVendorsDropdown() {
        try {
            const response = await fetch(vendorsURL);
            if (response.ok) {
                const vendors = await response.json();
                vendorSelect.innerHTML = '<option value="">Select Vendor</option>';
                vendors.forEach(v => {
                    const opt = document.createElement("option");
                    opt.value = v.id;
                    opt.textContent = `${v.name} (ID: ${v.id})`;
                    vendorSelect.appendChild(opt);
                });
            }
        } catch (error) {
            console.error("Error loading vendors:", error);
        }
    }

    // Load sent notifications
    async function loadNotifications() {
        try {
            const response = await fetch(API_URL);
            if (response.ok) {
                const messages = await response.json();
                tableBody.innerHTML = "";

                if (messages.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 15px;">No notifications sent yet.</td></tr>';
                    return;
                }

                messages.forEach(msg => {
                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td style="padding: 12px;">#${msg.id}</td>
                        <td style="padding: 12px;">${msg.vendor_name}</td>
                        <td style="padding: 12px;">${msg.subject}</td>
                        <td style="padding: 12px;">${msg.message}</td>
                        <td style="padding: 12px;">${msg.timestamp}</td>
                    `;
                    tableBody.appendChild(tr);
                });
            }
        } catch (error) {
            console.error("Error loading notifications:", error);
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red; padding: 15px;">Failed to load notifications.</td></tr>';
        }
    }

    // Send notification form submit
    if (notificationForm) {
        notificationForm.addEventListener("submit", async function (e) {
            e.preventDefault();

            const payload = {
                vendor_id: parseInt(vendorSelect.value),
                subject: document.getElementById("msg-subject").value,
                message: document.getElementById("msg-body").value
            };

            try {
                const response = await fetch(API_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    alert("Notification sent successfully!");
                    notificationForm.reset();
                    loadNotifications();
                } else {
                    const err = await response.json();
                    alert("Error: " + (err.detail || "Failed to send"));
                }
            } catch (error) {
                console.error("Error sending notification:", error);
            }
        });
    }

    loadVendorsDropdown();
    loadNotifications();
});