let records = JSON.parse(localStorage.getItem('records')) || [];
let monthlyBudget = parseFloat(localStorage.getItem('monthlyBudget')) || 5000;
let myChart = null;
let currentPhotoData = null;

// CORRECCIÓN DE INICIO:
window.addEventListener('DOMContentLoaded', () => {
    const now = new Date();
    const monthFilter = document.getElementById('month-filter');
    if (monthFilter) monthFilter.value = now.getMonth();
    
    updateCategories();
    updateApp(); // Esta función ahora escribe la fecha correctamente
});

function setBudget() {
    let newBudget = prompt("Límite de gastos mensual:", monthlyBudget);
    if (newBudget !== null && !isNaN(newBudget) && newBudget !== "") {
        monthlyBudget = parseFloat(newBudget);
        localStorage.setItem('monthlyBudget', monthlyBudget);
        updateApp();
    }
}

function previewImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = e => {
            currentPhotoData = e.target.result;
            document.getElementById('preview-container').innerHTML = `<img src="${currentPhotoData}">`;
        }
        reader.readAsDataURL(input.files[0]);
    }
}

function showPhoto(src) {
    document.getElementById('modal-img').src = src;
    document.getElementById('photo-modal').style.display = 'flex';
}

function requestNotif() {
    if (!("Notification" in window)) return alert("Tu navegador no soporta notificaciones.");
    Notification.requestPermission().then(permission => {
        if (permission === "granted") alert("Notificaciones activadas.");
    });
}

function updateCategories() {
    const type = document.getElementById('type').value;
    const catSelect = document.getElementById('category');
    const cats = {
        ingreso: ['💰 Sueldo', '📈 Inversión', '🎁 Regalo', '✨ Otros'],
        gasto: ['🍔 Comida', '🚌 Transporte', '🎬 Ocio', '🏠 Hogar', '🏥 Salud', '🛒 Compras']
    };
    catSelect.innerHTML = cats[type].map(c => `<option value="${c}">${c}</option>`).join('');
}

function addRecord() {
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;
    const desc = document.getElementById('description').value || category;
    const amount = parseFloat(document.getElementById('amount').value);
    const now = new Date();

    if (isNaN(amount) || amount <= 0) return alert("Monto no válido");

    records.push({
        id: Date.now(), type, category, desc, amount,
        day: now.getDate(), month: now.getMonth(), year: now.getFullYear(),
        photo: currentPhotoData
    });

    document.getElementById('amount').value = '';
    document.getElementById('description').value = '';
    document.getElementById('preview-container').innerHTML = '';
    currentPhotoData = null;
    updateApp();
}

function updateApp() {
    localStorage.setItem('records', JSON.stringify(records));
    const list = document.getElementById('expense-list');
    const totalEl = document.getElementById('total-amount');
    const label = document.getElementById('month-label');
    const monthFilter = document.getElementById('month-filter');

    const selectedMonth = parseInt(monthFilter.value);
    const currentYear = new Date().getFullYear();
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    
    // AQUÍ SE ARREGLA LA FECHA:
    if (label) label.innerText = `Saldo de ${monthNames[selectedMonth]} ${currentYear}`;

    const filtered = records.filter(r => r.month === selectedMonth && r.year === currentYear);
    let balance = 0, totalGasto = 0;
    list.innerHTML = '';

    filtered.slice().reverse().forEach(r => {
        if (r.type === 'ingreso') balance += r.amount;
        else { balance -= r.amount; totalGasto += r.amount; }
        
        list.innerHTML += `
            <tr class="record-row">
                <td><b style="color:${r.type === 'ingreso' ? '#2ecc71' : '#e74c3c'}">${r.desc}</b><br><small>${r.category}</small></td>
                <td style="text-align:right">
                    <b>$${r.amount.toFixed(2)}</b><br>
                    ${r.photo ? `<button onclick="showPhoto('${r.photo}')" style="font-size:10px; border:none; background:none; color:var(--primary); cursor:pointer">🖼️ Ticket</button>` : ''}
                </td>
                <td><button onclick="deleteRecord(${r.id})" style="border:none; background:none; color:#555; cursor:pointer;">✕</button></td>
            </tr>`;
    });

    // Barra de Presupuesto
    let percent = (totalGasto / monthlyBudget) * 100;
    document.getElementById('progress-fill').style.width = Math.min(percent, 100) + "%";
    document.getElementById('budget-text').innerText = `$${totalGasto.toFixed(0)} / $${monthlyBudget}`;
    document.getElementById('progress-fill').style.background = percent > 100 ? "#e74c3c" : (percent > 80 ? "#f1c40f" : "#2ecc71");

    totalEl.innerText = `$${balance.toFixed(2)}`;
    totalEl.style.color = balance >= 0 ? '#00adb5' : '#e74c3c';
    renderChart(filtered);
}

function searchRecords() {
    let input = document.getElementById('search-bar').value.toLowerCase();
    let rows = document.getElementsByClassName('record-row');
    Array.from(rows).forEach(row => row.style.display = row.innerText.toLowerCase().includes(input) ? "" : "none");
}

function renderChart(data) {
    const canvas = document.getElementById('myChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const expenses = data.filter(r => r.type === 'gasto');
    const counts = {};
    expenses.forEach(r => counts[r.category] = (counts[r.category] || 0) + r.amount);
    if (myChart) myChart.destroy();
    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: Object.keys(counts), datasets: [{ data: Object.values(counts), backgroundColor: ['#00adb5', '#2ecc71', '#e74c3c', '#f1c40f', '#9b59b6'] }] },
        options: { plugins: { legend: { position: 'bottom', labels: { color: 'white' } } } }
    });
}

function deleteRecord(id) { if(confirm("¿Eliminar?")) { records = records.filter(r => r.id !== id); updateApp(); } }

function exportToCSV() {
    const selectedMonth = parseInt(document.getElementById('month-filter').value);
    const filtered = records.filter(r => r.month === selectedMonth);
    let csv = "data:text/csv;charset=utf-8,Fecha,Tipo,Categoria,Nota,Monto\n";
    filtered.forEach(r => csv += `${r.day}/${r.month+1}/${r.year},${r.type},${r.category},${r.desc},${r.amount}\n`);
    const link = document.createElement("a"); link.setAttribute("href", encodeURI(csv)); link.setAttribute("download", "Finanzas.csv");
    document.body.appendChild(link); link.click();
}

function clearAll() { if(confirm("¿Borrar todo?")) { records = []; updateApp(); } }