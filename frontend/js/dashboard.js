document.addEventListener("DOMContentLoaded", async function () {
    
    // Elements to display summary numbers
    const vendorCountEl = document.getElementById("total-vendors-count");
    const orderCountEl = document.getElementById("total-orders-count");
    const avgQualityEl = document.getElementById("avg-quality-score");

    try {
        // Fetch vendors data from backend
        const vendorResponse = await fetch("http://127.0.0.1:8000/vendors/");
        let vendorCount = 0;
        let vendorNames = [];
        let qualityScores = [];

        if (vendorResponse.ok) {
            const vendors = await vendorResponse.json();
            vendorCount = vendors.length;
            vendorCountEl.innerText = vendorCount;

            // Generate mock analytics data for charts based on vendor list
            vendors.forEach(vendor => {
                vendorNames.push(vendor.name);
                // Mock score between 6 and 10
                const score = (Math.random() * (10 - 6) + 6).toFixed(1);
                qualityScores.push(parseFloat(score));
            });

            // Calculate overall average score
            if (qualityScores.length > 0) {
                const totalScore = qualityScores.reduce((acc, curr) => acc + curr, 0);
                avgQualityEl.innerText = (totalScore / qualityScores.length).toFixed(1);
            }
        }

        // Initialize Bar Chart (Vendor Performance)
        const ctxBar = document.getElementById('vendorPerformanceChart').getContext('2d');
        new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: vendorNames.length > 0 ? vendorNames : ['Vendor A', 'Vendor B', 'Vendor C'],
                datasets: [{
                    label: 'Quality Score (out of 10)',
                    data: qualityScores.length > 0 ? qualityScores : [8.5, 7.2, 9.1],
                    backgroundColor: 'rgba(54, 162, 235, 0.6)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: { display: true, text: 'Vendor Quality Ratings' }
                },
                scales: {
                    y: { beginAtZero: true, max: 10 }
                }
            }
        });

        // Initialize Doughnut Chart (Order Status Mock Data)
        const ctxPie = document.getElementById('orderStatusChart').getContext('2d');
        new Chart(ctxPie, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'Pending', 'Delayed'],
                datasets: [{
                    data: [15, 5, 2], // Dummy data for orders breakdown
                    backgroundColor: [
                        'rgba(75, 192, 192, 0.6)', // Green
                        'rgba(255, 206, 86, 0.6)', // Yellow
                        'rgba(255, 99, 132, 0.6)'  // Red
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: { display: true, text: 'Purchase Orders Status' }
                }
            }
        });

        // We will update actual Order Count later when Order API is fully integrated
        orderCountEl.innerText = "22"; // Static mock count for now

    } catch (error) {
        console.error("Dashboard Error:", error);
    }
});