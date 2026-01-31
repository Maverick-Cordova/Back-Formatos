
import { Request, Response } from 'express';
import { ProductosRepository } from "./productos";
import { EnviosRepository } from "./envios";
import puppeteer from 'puppeteer';

const enviosRepo = new EnviosRepository();
const productosRepo = new ProductosRepository();

function formatoFechaEsp(date: Date) {
  const day = date.getDate();
  const year = date.getFullYear();
  const month = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(date);
  return `${day} de ${month} del ${year}`;
}

export async function descargarFormulario(req: Request, res: Response) {
  try {
    const envioId = Number(req.params.envioId);
    const envio = await enviosRepo.obtenerEnvioPorId(envioId);
    if (!envio) return res.status(404).json({ mensaje: 'Envío no encontrado' });

    const usuario = await enviosRepo.usuario(envio.usuario_id);
    const productos = await productosRepo.obtenerPorEnvio(envioId);

    const fechaConstancia = formatoFechaEsp(new Date());

    
    const logoUrl = 'https://upload.wikimedia.org/wikipedia/commons/6/6d/LogoUGcolor.png';
//diseño del documento
const html = `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Formato 2 - Publicación de Artículo</title>

<style>
@page { size: A4; margin: 22mm 18mm; }

body{
  font-family: Arial, Helvetica, sans-serif;
  font-size: 12px;
  color:#000;
  margin:0;
  padding:0;
  position:relative;
}

/* Marca de agua UG */
.watermark{
  position: fixed;
  top:0; left:0; right:0; bottom:0;
  background:url('https://upload.wikimedia.org/wikipedia/commons/6/6d/LogoUGcolor.png') no-repeat center center;
  background-size: 520px;
  opacity:0.06;
  z-index:0;
}

/* Header */
.header{
  display:grid;
  grid-template-columns: 120px 1fr 120px;
  align-items:center;
  z-index:2;
  position:relative;
}

.logo{
  width:95px;
}

.header-center{
  text-align:center;
  font-size:13px;
  line-height:1.4;
}

.header-center b{
  font-size:14px;
}

/* Títulos */
.title{
  text-align:center;
  margin-top:18px;
  font-weight:bold;
  font-size:13px;
}

.subtitle{
  text-align:center;
  margin-top:6px;
  font-size:12px;
}

.periodo{
  text-align:center;
  margin-top:8px;
  font-size:12px;
}

/* Datos */
.datos{
  margin-top:14px;
  font-size:12px;
}

.row{
  display:flex;
  margin-bottom:6px;
}

.label{
  width:90px;
  font-weight:bold;
}

.value{
  flex:1;
  border-bottom:1px dotted #000;
}

/* Tabla */
table{
  width:100%;
  border-collapse:collapse;
  margin-top:12px;
  font-size:11px;
}

th,td{
  border:1px solid #000;
  padding:6px;
  vertical-align:top;
}

th{
  text-align:center;
  font-weight:bold;
}

/* Texto legal */
.legal{
  margin-top:14px;
  font-size:12px;
}

/* Firmas */
.firmas{
  margin-top:28px;
  font-size:12px;
}

.firma{
  margin-top:14px;
}

.line{
  border-bottom:1px dotted #000;
  width:100%;
  height:18px;
}

/* Footer */
.footer{
  position:fixed;
  bottom:10mm;
  left:18mm;
  right:18mm;
  font-size:10px;
  display:flex;
  justify-content:space-between;
}
</style>
</head>

<body>
<div class="watermark"></div>

<div class="header">
  <div>
    <img class="logo" src="https://upload.wikimedia.org/wikipedia/commons/6/6d/LogoUGcolor.png">
  </div>

  <div class="header-center">
    <b>UNIVERSIDAD DE GUAYAQUIL</b><br>
    FACULTAD DE CIENCIAS FÍSICAS Y MATEMÁTICAS<br>
    📘 PUBLICACIÓN DE ARTÍCULO
  </div>

  <div style="text-align:right;">
    <img class="logo" src="https://upload.wikimedia.org/wikipedia/commons/6/6d/LogoUGcolor.png">
  </div>
</div>

<div class="subtitle">
  Período Académico: ${envio.periodo_academico || 'CII 2025-2026'}
</div>

<div class="periodo">
  PERIODO: DESDE: ${envio.fecha_inicio || '01/04/2025'} &nbsp;&nbsp;&nbsp;
  HASTA: ${envio.fecha_limite || '29/07/2025'}
</div>

<div class="datos">
  <div class="row">
    <div class="label">Apellidos:</div>
    <div class="value">${usuario?.apellido || ''}</div>
  </div>

  <div class="row">
    <div class="label">Nombres:</div>
    <div class="value">${usuario?.nombre || ''}</div>
  </div>

  <div class="row">
    <div class="label">Dedicación:</div>
    <div class="value">${envio.dedicacion || 'TC ( X ) – MT – TP'}</div>
  </div>

  <div class="row">
    <div class="label">Fondo:</div>
    <div class="value">Fondo de tiempo para publicación de artículo: ${envio.fondo_tiempo || '1 hora'}</div>
  </div>
</div>

<table>
  <thead>
    <tr>
      <th>Productos Científicos / Capacitación docente</th>
      <th>Indicar avances en cantidad o porcentaje del Ciclo Anterior</th>
      <th>Cantidad / Porcentaje de Avances del Ciclo Vigente</th>
      <th>Fecha Planificada de entrega de resultados</th>
    </tr>
  </thead>
  <tbody>
    ${
      productos.map(p => `
        <tr>
          <td>${p.tipo_producto || ''}</td>
          <td>${p.porcentaje_avance_ciclo_anterior || ''}</td>
          <td>${p.porcentaje_avance_ciclo_vigente || ''}</td>
          <td>${p.fecha_planificada_entrega || ''}</td>
        </tr>
      `).join('')
    }
  </tbody>
</table>

<div class="legal">
Para que así conste, a los ${fechaConstancia}.
</div>

<div class="firmas">
  <div class="firma">
    Firma del Docente
    <div class="line"></div>
  </div>

  <div class="firma">
    Firma del Director de Carrera
    <div class="line"></div>
  </div>

  <div class="firma">
    Revisado Por:
    <div class="line"></div>
  </div>

  <div class="firma">
    Firma del Gestor General de Investigación de la Facultad
    <div class="line"></div>
  </div>
</div>

<div class="footer">
  <div>Decanato de Formación Académica y Profesional</div>
  <div>www.ug.edu.ec</div>
</div>

</body>
</html>
`;

    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();

    await page.setRequestInterception(true);
    page.on('request', (req) => {
      req.continue();
    });

    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '18mm', bottom: '18mm', left: '16mm', right: '16mm' }
    });
    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="formulario_capacitacion_${envio.id}.pdf"`);
    return res.send(pdfBuffer);

  } catch (err: any) {
    console.error('Error generar PDF:', err);
    return res.status(500).json({ mensaje: 'Error generando PDF' });
  }
}
