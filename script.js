let base64Logo = null;

function previewLogo(event) {
    const reader = new FileReader();
    reader.onload = () => {
        const output = document.getElementById('logoPreview');
        output.src = reader.result;
        output.style.display = 'block';
        document.getElementById('uploadLabel').style.display = 'none';
        base64Logo = reader.result;
    };
    reader.readAsDataURL(event.target.files[0]);
}

function syncAndCalculate() {
    // Sincronizar textos
    document.getElementById('view-proveedor').innerText = document.getElementById('proveedor').value;
    document.getElementById('view-cuotas').innerText = document.getElementById('numCuotas').value;
    document.getElementById('view-vence').innerText = document.getElementById('fechaVence').value;

    let subtotal = 0;
    document.querySelectorAll('#productTable tbody tr').forEach(row => {
        const qty = parseFloat(row.querySelector('.qty').value) || 0;
        const price = parseFloat(row.querySelector('.price').value) || 0;
        const total = qty * price;
        row.querySelector('.row-total').innerText = total.toFixed(2);
        subtotal += total;
    });

    const igv = subtotal * 0.18;
    const total = subtotal + igv;

    document.getElementById('subtotal').innerText = subtotal.toFixed(2);
    document.getElementById('igv').innerText = igv.toFixed(2);
    document.getElementById('total').innerText = total.toFixed(2);
    document.getElementById('view-monto-pend').innerText = total.toFixed(2);
}

document.addEventListener('input', syncAndCalculate);

async function exportPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    
    // Diseño de cabecera en PDF
    if (base64Logo) doc.addImage(base64Logo, 'PNG', 15, 15, 30, 30);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(30, 41, 59);
    doc.text("COTIZACIÓN DE PRODUCTOS G.L.P.", 200, 25, { align: "right" });
    
    doc.setFontSize(10);
    doc.text("PROVEEDOR:", 15, 55);
    doc.setFont("helvetica", "normal");
    doc.text(document.getElementById('proveedor').value, 15, 60);
    
    doc.text(`Fecha Emisión: ${document.getElementById('fechaEmision').value}`, 15, 68);
    doc.text(`Moneda: Soles (S/)`, 15, 74);

    // Tabla
    const rows = [];
    document.querySelectorAll('#productTable tbody tr').forEach(tr => {
        rows.push([
            parseFloat(tr.querySelector('.qty').value).toFixed(2),
            'CILINDRO',
            tr.cells[2].innerText,
            `S/${parseFloat(tr.querySelector('.price').value).toFixed(2)}`,
            `S/${tr.querySelector('.row-total').innerText}`
        ]);
    });

    doc.autoTable({
        startY: 85,
        head: [['Cantidad', 'Unidad', 'Descripción', 'Valor Unitario', 'Importe']],
        body: rows,
        headStyles: { fillColor: [30, 41, 59], textColor: 255 },
        styles: { fontSize: 9, cellPadding: 5 }
    });

    const finalY = doc.lastAutoTable.finalY + 15;

    // Totales y Condiciones
    doc.setFont("helvetica", "bold");
    doc.text("Condiciones de Pago", 15, finalY);
    doc.setFont("helvetica", "normal");
    doc.text(`• Forma de pago: Crédito`, 15, finalY + 7);
    doc.text(`• Monto pendiente: S/${document.getElementById('total').innerText}`, 15, finalY + 13);
    doc.text(`• Número de cuotas: ${document.getElementById('numCuotas').value}`, 15, finalY + 19);
    doc.text(`• Fecha de vencimiento: ${document.getElementById('fechaVence').value}`, 15, finalY + 25);

    doc.setFont("helvetica", "bold");
    doc.text(`Sub Total: S/${document.getElementById('subtotal').innerText}`, 195, finalY + 7, {align: "right"});
    doc.text(`IGV (18%): S/${document.getElementById('igv').innerText}`, 195, finalY + 13, {align: "right"});
    doc.setFontSize(12);
    doc.text(`TOTAL: S/${document.getElementById('total').innerText}`, 195, finalY + 22, {align: "right"});

    doc.save(`Cotizacion_${Date.now()}.pdf`);
}

syncAndCalculate();