document.addEventListener("DOMContentLoaded", function() {
    
    const token = localStorage.getItem('access_token');
    
    if (!token) {
        alert("Please login to access the dashboard!");
        window.location.href = "login.html";
        return;
    }

   
    document.getElementById('logoutBtn').addEventListener('click', function() {
        
        localStorage.removeItem('access_token');
        window.location.href = "login.html";
    });

    
});