document.addEventListener("DOMContentLoaded", function () {
    const container = document.getElementById("notification-container");

    // Static mock data for notifications
    const notifications = [
        { id: 1, title: "New Vendor Registered", desc: "Vendor 'Dan Tech' has successfully registered on the platform.", time: "10 mins ago", type: "success" },
        { id: 2, title: "Order Delayed", desc: "Purchase Order from 'Bubu Tech' is delayed by 2 days. Action required.", time: "1 hour ago", type: "danger" },
        { id: 3, title: "Quality Check Required", desc: "Delivery from 'Chaitanya' is ready for quality inspection.", time: "3 hours ago", type: "warning" },
        { id: 4, title: "Payment Processed", desc: "Invoice #INV-998 has been cleared successfully.", time: "1 day ago", type: "success" }
    ];

    container.innerHTML = "";

    // Generate HTML for each notification card
    notifications.forEach(noti => {
        const card = document.createElement("div");
        card.className = `notification-card ${noti.type}`;
        
        card.innerHTML = `
            <div>
                <div class="noti-title">${noti.title}</div>
                <div style="font-size: 14px; color: #555;">${noti.desc}</div>
            </div>
            <div class="noti-time">${noti.time}</div>
        `;
        
        container.appendChild(card);
    });
});