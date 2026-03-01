// Variables globales
let movimientos = JSON.parse(localStorage.getItem('finanzas_actual')) || [];
let historico = JSON.parse(localStorage.getItem('finanzas_historico')) || [];
let miGrafico = null;

// Ejecutar al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    renderizarTodo();
});

function agregarMovimiento(tipo) {
    const conceptoInput = document.getElementById('concepto');
    const montoInput = document.getElementById('monto');
    const concepto = conceptoInput.value.trim();
    const monto = parseFloat(montoInput.value);

    if (concepto && !isNaN(monto) && monto > 0) {
        const nuevo = {
            id: Date.now(),
            concepto: concepto,
            monto: tipo === 'gasto' ? -monto : monto,
            fecha: new Date().toLocaleDateString()
        };

        movimientos.push(nuevo);
        actualizarStorage();
        renderizarTodo();
        
        // Limpiar campos
        conceptoInput.value = '';
        montoInput.value = '';
    } else {
        alert("Por favor, ingresa un concepto y un monto válido.");
    }
}

function renderizarTodo() {
    const lista = document.getElementById('lista-gastos');
    const totalDisplay = document.getElementById('total');
    lista.innerHTML = '';
    let saldoTotal = 0;

    movimientos.forEach(item => {
        saldoTotal += item.monto;
        const li = document.createElement('li');
        const colorClase = item.monto > 0 ? '#2ecc71' : '#ff4d4d';
        
        li.innerHTML = `
            <div>
                <strong>${item.concepto}</strong><br>
                <small>${item.fecha}</small>
            </div>
            <div style="display:flex; align-items:center;">
                <span style="color: ${colorClase}; font-weight:bold; margin-right:15px;">
                    ${item.monto > 0 ? '+' : ''}$${Math.abs(item.monto).toFixed(2)}
                </span>
                <button onclick="borrar(${item.id})" class="delete-btn">✕</button>
            </div>
        `;
        lista.appendChild(li);
    });

    totalDisplay.innerText = `$${saldoTotal.toFixed(2)}`;
    actualizarGrafico();
    mostrarHistorico();
}

function actualizarGrafico() {
    const ctx = document.getElementById('graficoGastos').getContext('2d');
    
    // Agrupar gastos por la primera palabra del concepto (Categoría)
    const categorias = {};
    movimientos.filter(m => m.monto < 0).forEach(m => {
        const cat = m.concepto.split(' ')[0].toUpperCase();
        categorias[cat] = (categorias[cat] || 0) + Math.abs(m.monto);
    });

    if (miGrafico) miGrafico.destroy();

    // Solo mostrar gráfico si hay gastos
    if (Object.keys(categorias).length > 0) {
        miGrafico = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(categorias),
                datasets: [{
                    data: Object.values(categorias),
                    backgroundColor: ['#00adb5', '#ff6384', '#ffce56', '#4bc0c0', '#9966ff', '#ff9f40'],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                plugins: { legend: { position: 'bottom', labels: { color: 'white', font: { size: 10 } } } }
            }
        });
    }
}

function cerrarMes() {
    if (movimientos.length === 0) return;

    if (confirm("¿Finalizar mes actual? Se guardará el resumen y se limpiará la lista.")) {
        let totalMes = movimientos.reduce((acc, item) => acc + item.monto, 0);
        let mesAnio = new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

        historico.unshift({ fecha: mesAnio, resultado: totalMes });
        localStorage.setItem('finanzas_historico', JSON.stringify(historico));

        movimientos = [];
        actualizarStorage();
        renderizarTodo();
    }
}

function mostrarHistorico() {
    const divH = document.getElementById('resumen-historico');
    if (historico.length === 0) {
        divH.innerHTML = '';
        return;
    }
    
    divH.innerHTML = '<h3>Historial de Cierres</h3>';
    historico.forEach(h => {
        const color = h.resultado >= 0 ? '#2ecc71' : '#e74c3c';
        divH.innerHTML += `
            <div style="display:flex; justify-content:space-between; margin-bottom:5px; font-size:0.9em;">
                <span>${h.fecha}:</span>
                <strong style="color:${color}">$${h.resultado.toFixed(2)}</strong>
            </div>`;
    });
}

function actualizarStorage() {
    localStorage.setItem('finanzas_actual', JSON.stringify(movimientos));
}

function borrar(id) {
    movimientos = movimientos.filter(m => m.id !== id);
    actualizarStorage();
    renderizarTodo();
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
