document.addEventListener("DOMContentLoaded", () => {
  const ctx = document.getElementById("visitasChart").getContext("2d");

  new Chart(ctx, {
    type: "line",
    data: {
      labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"],
      datasets: [{
        label: "Visitas",
        data: [30, 50, 40, 60, 75, 90],
        borderColor: "#f39c12",
        backgroundColor: "rgba(243, 156, 18, 0.2)",
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
});
