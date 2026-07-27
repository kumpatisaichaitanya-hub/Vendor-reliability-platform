document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault(); 

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('errorMessage');
    
    errorDiv.textContent = ""; 

    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    try {
        const response = await fetch('http://127.0.0.1:8000/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
        
            localStorage.setItem('access_token', data.access_token);
            alert("Login Successful!");
            window.location.href = "dashboard.html"; 
        } else {
    
            errorDiv.textContent = data.detail || "Login failed. Please check credentials.";
        }
    } catch (error) {
        console.error("Error:", error);
        errorDiv.textContent = "Server is not responding. Ensure backend is running.";
    }
});