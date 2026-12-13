document.addEventListener("DOMContentLoaded", () => {
    // 1. Server Node Inspector Logic
    const checkNodeBtn = document.getElementById("check-node-btn");
    const nodePanel = document.getElementById("node-panel");
    const displayHost = document.getElementById("display-host");
    const displayNodeId = document.getElementById("display-node-id");
    const displayTime = document.getElementById("display-time");

    // Generate a random session identifier for this browser tab
    const sessionNodeId = "NODE-" + Math.random().toString(36).substring(2, 7).toUpperCase();

    checkNodeBtn.addEventListener("click", () => {
        nodePanel.classList.toggle("hidden");

        // Automatically grabs the EC2 or Lightsail Public IP from the browser address bar
        const currentHost = window.location.hostname || "Local File Preview";
        const currentPort = window.location.port ? `:${window.location.port}` : "";

        displayHost.textContent = `${currentHost}${currentPort}`;
        displayNodeId.textContent = sessionNodeId;
        displayTime.textContent = new Date().toLocaleTimeString();
    });

    // 2. Interactive Scaling Simulator Logic
    const trafficSlider = document.getElementById("traffic-slider");
    const visitorCount = document.getElementById("visitor-count");
    const recommendation = document.getElementById("scaling-recommendation");

    trafficSlider.addEventListener("input", (event) => {
        const visitors = parseInt(event.target.value, 10);
        visitorCount.textContent = visitors;

        if (visitors < 250) {
            recommendation.style.borderLeftColor = "#2ecc71";
            recommendation.style.background = "#eafaf1";
            recommendation.innerHTML = `Status: <strong>Normal Load</strong> — 1x Small EC2 Instance or Lightsail Bundle handles this comfortably.`;
        } else if (visitors < 650) {
            recommendation.style.borderLeftColor = "#ff9900";
            recommendation.style.background = "#fef5e7";
            recommendation.innerHTML = `Status: <strong>Moderate Spike</strong> — Consider <strong>Vertical Scaling</strong> (upgrading to a larger EC2 instance type) for more CPU/RAM.`;
        } else {
            recommendation.style.borderLeftColor = "#e74c3c";
            recommendation.style.background = "#fdedec";
            recommendation.innerHTML = `Status: <strong>High Traffic Alert</strong> — <strong>Horizontal Scaling</strong> triggered! Auto Scaling Group launches a 2nd EC2 instance from your custom AMI.`;
        }
    });

    // 3. Static Contact Form Handler (No Database Needed)
    const contactForm = document.getElementById("contact-form");
    const formFeedback = document.getElementById("form-feedback");

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = document.getElementById("user-name").value.trim();
        const email = document.getElementById("user-email").value.trim();

        if (name && email) {
            formFeedback.textContent = `Thank you, ${name}! Your demo inquiry (${email}) was processed client-side.`;
            contactForm.reset();
        }
    });
});