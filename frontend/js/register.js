document.addEventListener("DOMContentLoaded", function() {
    
    const form = document.getElementById('registerForm');
    const errorMessage = document.getElementById('errorMessage');

    form.addEventListener('submit', async function(e) {
        e.preventDefault(); 

        const userData = {
            username: document.getElementById('username').value,
            email: document.getElementById('email').value,
            password: document.getElementById('password').value,
            role: document.getElementById('role').value
        };

        try {
            // Note: Change this URL if your backend registration route is different
            const response = await fetch('http://127.0.0.1:8000/auth/register', { 
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            if (response.ok) {
                alert("Registration Successful! Please login.");
                window.location.href = "login.html"; // సక్సెస్ అయితే లాగిన్ పేజీకి పంపిస్తాం
            } else {
                const data = await response.json();
                errorMessage.innerText = data.detail || "Registration failed. Try again.";
                errorMessage.style.display = "block";
            }
        } catch (error) {
            console.error("Error:", error);
            errorMessage.innerText = "Server error. Is backend running?";
            errorMessage.style.display = "block";
        }
    });
});