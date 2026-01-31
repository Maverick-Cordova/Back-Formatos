import { Request, Response } from 'express';
import { EnviosRepository } from "./envios";
import { Formato3Repository } from '../../modules/formato 3/repository';
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const enviosRepo = new EnviosRepository();
const formato3Repo = new Formato3Repository();
function formatoFechaEsp(date: Date) {
  const day = date.getDate();
  const year = date.getFullYear();
  const month = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(date);
  return `${day} de ${month} del ${year}`;
}

export async function descargarFormularioCapacitacion(req: Request, res: Response) {
  try {
    const envioId = Number(req.params.envioId);
    const envio = await enviosRepo.obtenerEnvioPorId(envioId);
    if (!envio) return res.status(404).json({ mensaje: 'Envío no encontrado' });

    const usuario = await enviosRepo.usuario(envio.usuario_id);
    const capacitaciones = await formato3Repo.listarPorEnvio(envioId);
    const fechaConstancia = formatoFechaEsp(new Date());

    const logoHeader = 'https://herramientastics.ug.edu.ec/horarios/images/logo/UG.png';
    const logoWatermark = 'https://upload.wikimedia.org/wikipedia/commons/6/6d/LogoUGcolor.png';

    const campusPath = path.resolve(__dirname, '..', '..', 'uploads', 'logoLetra.png');
    let logoCampusSrc = '';
    try {
      if (fs.existsSync(campusPath)) {
        const buf = fs.readFileSync(campusPath);
        logoCampusSrc = `data:image/png;base64,${buf.toString('base64')}`;
      }
    } catch (e) {

      logoCampusSrc = '';
    }

    if (!logoCampusSrc) logoCampusSrc = logoHeader;

    const filasTabla = [
      { 
        texto: 'Cursos de Capacitación en formación académica.',
        tipo: 'formacion_academica',
        clase: 'row-blue'
      },
      { 
        texto: 'Cursos de Capacitación profesionalizante',
        tipo: 'profesionalizante',
        clase: ''
      },
      { 
        texto: 'Curso de Capacitación en el área de la investigación',
        tipo: 'investigacion',
        clase: 'row-blue'
      },
      { 
        texto: 'Curso de Capacitación realizado en otras instituciones educativas nacionales/internacionales.',
        tipo: 'instituciones_nacionales_internacionales',
        clase: ''
      },
      { 
        texto: 'Otros(especifique):',
        tipo: 'otros',
        clase: 'row-blue'
      }
    ];

    // Mapear capacitaciones a las filas
    const filasConDatos = filasTabla.map(fila => {
      const cap = capacitaciones?.find(c => c.tipo_capacitacion === fila.tipo);
      
      let textoFila = fila.texto;
      if (fila.tipo === 'otros' && cap?.detalle_otros) {
        textoFila = `Otros(especifique): ${cap.detalle_otros}`;
      }

      return {
        texto: textoFila,
        clase: fila.clase,
        inscrito: cap?.opcion_capacitacion === 'inscrito_cursando' ? '✔' : '',
        certificado_vicerrectorado: cap?.opcion_capacitacion === 'certificado_vicerrectorado' 
          ? (cap.porcentaje_certificado ? `${cap.porcentaje_certificado}%` : '✔') 
          : '',
        certificado_universidad: cap?.opcion_capacitacion === 'certificado_nacional_internacional' 
          ? (cap.porcentaje_certificado ? `${cap.porcentaje_certificado}%` : '✔') 
          : ''
      };
    });
//diseño del documento

const html = `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Formato 3 - Capacitación Docente</title>

<style>
@page { 
  size: A4;
  margin: 15mm 20mm 15mm 20mm;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Calibri', 'Arial', sans-serif;
  font-size: 11pt;
  color: #000;
  line-height: 1.15;
}

.container {
  width: 100%;
  max-width: 100%;
}

/* Posicionamiento para watermark */
.container { position: relative; z-index: 1; background: #fff; }
.watermark { position: absolute; left: 50%; top: 52%; transform: translate(-50%, -50%); z-index: 0; opacity: 0.14; pointer-events: none; }
.watermark img { width: 90%; max-width: 1100px; height: auto; display:block; filter: brightness(1.02) saturate(0.95); }
/* Header con logos */
.header-logos {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20pt;
  padding-top: 10pt;
}

.logo-left {
  display: flex;
  align-items: center;
  gap: 8pt;
}

.logo-left img {
  height: 50pt;
  width: auto;
}

.logo-left-text {
  display: flex;
  flex-direction: column;
}

.logo-left-text .ug-text {
  font-size: 10pt;
  font-weight: normal;
  line-height: 1.2;
  color: #000;
}

.logo-left-text .ug-name {
  font-size: 13pt;
  font-weight: bold;
  line-height: 1.1;
}

.logo-right {
  text-align: right;
}

.logo-right .slogan {
  font-size: 8pt;
  font-weight: bold;
  line-height: 1.1;
  margin-bottom: 2pt;
}

.logo-right .campus {
  font-size: 10pt;
  font-weight: normal;
  font-style: italic;
}

/* Header centrado */
.header-section {
  text-align: center;
  margin-bottom: 18pt;
}

.header-line {
  margin-bottom: 2pt;
  font-size: 11pt;
  line-height: 1.2;
  font-weight: normal;
}

.header-line strong {
  font-weight: bold;
}

/* Sección de datos del docente */
.data-section {
  margin-bottom: 10pt;
}

.data-row {
  display: flex;
  margin-bottom: 3pt;
}

.data-label {
  font-size: 11pt;
  min-width: 80pt;
}

  .data-value {
    font-size: 11pt;
    flex: 1;
    padding: 2pt 8pt;
    min-height: 18pt;
  }

.data-row-split {
  display: flex;
  gap: 20pt;
  margin-bottom: 3pt;
}

.data-item {
  flex: 1;
  display: flex;
  font-size: 11pt;
}

.data-item .label {
  min-width: 70pt;
}

  .data-item .value {
    flex: 1;
    padding: 2pt 8pt;
    min-height: 18pt;
  }

/* Fondo de tiempo con icono y fondo azul */
.fondo-tiempo-row {
  margin-top: 8pt;
  margin-bottom: 12pt;
}

.fondo-tiempo {
  display: inline-flex;
  align-items: center;
  gap: 6pt;
  background-color: #D4E9F7;
  padding: 4pt 10pt;
  font-weight: bold;
  font-size: 11pt;
}

.fondo-icono {
  width: 12pt;
  height: 12pt;
  background-color: #0066CC;
  border-radius: 2pt;
  display: inline-block;
}

/* Tabla */
.table-section {
  margin: 15pt 0;
  width: 100%;
}

table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

/* Headers */
th {
  background-color: #FFFFFF;
  border: 1.5pt solid #000;
  padding: 6pt 4pt;
  text-align: center;
  font-weight: bold;
  vertical-align: middle;
  line-height: 1.1;
  font-size: 8pt;
}

.header-col-left {
  text-align: left !important;
  padding-left: 10pt !important;
  font-size: 9pt;
}

/* Celdas */
td {
  border: 1.5pt solid #000;
  padding: 5pt 4pt;
  vertical-align: top;
  font-size: 8pt;
  line-height: 1.15;
}

td.course-col {
  text-align: left;
  padding-left: 6pt;
  width: 35%;
}

td.data-col {
  text-align: center;
  vertical-align: middle;
  width: 21.66%;
}

/* Filas con fondo gris claro en la tabla */
.row-blue {
  background-color: #f0f0f0;
}

/* Pie de página de tabla */
.table-footer {
  margin-top: 12pt;
  font-size: 11pt;
}

/* Firmas */
.signature-section {
  margin-top: 20pt;
}

.signature-item {
  margin-bottom: 16pt;
}

.signature-label {
  font-size: 11pt;
}

.signature-line {
  border-bottom: 1pt dotted #000;
  width: 100%;
  margin-top: 2pt;
  display: inline-block;
  min-width: 300pt;
}

.signature-centered {
  text-align: center;
  margin-top: 35pt;
  margin-bottom: 20pt;
}

.signature-centered-line {
  border-top: 1.5pt solid #000;
  width: 350pt;
  margin: 0 auto 8pt auto;
}

/* Memorando */
.memorando-section {
  margin-top: 20pt;
  font-size: 8pt;
  text-align: justify;
  line-height: 1.2;
}

/* Footer con contacto */
.footer-contact {
  margin-top: 15pt;
  font-size: 8pt;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10pt;
  border-top: 1pt solid #ccc;
}

.contact-left {
  flex: 1;
  color: #0066A1;
  font-weight: bold;
}

.contact-center {
  flex: 1;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4pt;
}

.contact-right {
  flex: 1;
  text-align: right;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 6pt;
  font-size: 7.5pt;
}

.icon {
  width: 14pt;
  height: 14pt;
  border-radius: 50%;
  display: inline-block;
}

.icon-phone { background-color: #0088CC; }
.icon-web { background-color: #0088CC; }
.icon-email { background-color: #0088CC; }
.icon-location { background-color: #0088CC; }

</style>
</head>

<body>
<div class="container">
  <!-- watermark centered -->
  <div class="watermark"><img src="${logoWatermark}" alt="watermark"></div>
  
  <!-- Header con logos -->
  <div class="header-logos">
    <div class="logo-left">
      <img src="${logoHeader}" alt="Logo UG">
    </div>
    <div class="logo-right">
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
        <img src="${logoCampusSrc}" alt="Logo Campus" style="height:48pt;width:auto;margin-top:2pt;" />
      </div>
    </div>
  </div>

  <!-- Header centrado -->
  <div class="header-section">
    <div class="header-line"><strong>UNIVERSIDAD DE GUAYAQUIL</strong></div>
    <div class="header-line"><strong>FACULTAD DE CIENCIAS MATEMÁTICAS Y FÍSICAS</strong></div>
    <div class="header-line"><strong>CAPACITACIÓN DOCENTE</strong></div>
    <div class="header-line" style="margin-top: 10pt;">Período Académico: <strong>${envio.periodo_academico || 'CI 2025-2026'}</strong></div>
    <div class="header-line">PERIODO: DESDE: <strong>${envio.fecha_inicio || '01/04/2025'}</strong> &nbsp;&nbsp;&nbsp; HASTA: <strong>${envio.fecha_limite || '29/07/2025'}</strong></div>
  </div>

  <!-- Datos del docente -->
  <div class="data-section">
    <div class="data-row">
      <div class="data-label">Apellidos:</div>
      <div class="data-value">${usuario?.apellido || ''}</div>
    </div>
    
    <div class="data-row">
      <div class="data-label">Nombres:</div>
      <div class="data-value">${usuario?.nombre || ''}</div>
    </div>
    
    <div class="data-row-split">
      <div class="data-item">
        <span class="label">Profesor:</span>
        <span class="value">${envio.tipo_profesor || 'Titular'}</span>
      </div>
      <div class="data-item">
        <span class="label">Dedicación:</span>
        <span class="value">${envio.dedicacion || 'TC(X)'}</span>
      </div>
    </div>
    
    <div class="fondo-tiempo-row">
      <div class="fondo-tiempo">
        <span class="fondo-icono"></span>
        <span>Fondo de tiempo para capacitación docente: ${envio.fondo_tiempo || '2 horas'}</span>
      </div>
    </div>
  </div>

  <!-- Tabla -->
  <div class="table-section">
    <table>
      <thead>
        <tr>
          <th rowspan="2" class="header-col-left" style="width: 35%;">
            Capacitación docente
          </th>
          <th colspan="3" style="width: 65%;">
            Período 2024-2025 CII
          </th>
        </tr>
        <tr>
          <th style="width: 21.66%;">
            Inscrito/cursando<br>(notificación vía<br>correo)
          </th>
          <th style="width: 21.66%;">
            Certificado<br>Emitido por el<br>Vicerrectorado<br>Académico<br>40 horas<br>Mínimo.
          </th>
          <th style="width: 21.66%;">
            Certificado emitido por<br>Universidad<br>Nacional/Internacional.<br>40 horas mínimo.
          </th>
        </tr>
      </thead>
      <tbody>
        ${filasConDatos.map(fila => `
          <tr class="${fila.clase}">
            <td class="course-col">${fila.texto}</td>
            <td class="data-col">${fila.inscrito}</td>
            <td class="data-col">${fila.certificado_vicerrectorado}</td>
            <td class="data-col">${fila.certificado_universidad}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <!-- Pie de tabla -->
  <div class="table-footer">
    Para que así conste, al ${fechaConstancia}.
  </div>

  <!-- Firmas -->
  <div class="signature-section">
    <div class="signature-item">
      <div class="signature-label">Firma del Docente.</div>
    </div>

    <div class="signature-item">
      <div class="signature-label">Revisado Por: <span class="signature-line"></span></div>
    </div>
  </div>

  <!-- Firma centrada -->
  <div class="signature-centered">
    <div class="signature-centered-line"></div>
    <strong>Firma del Gestor de Personal Académico de la Facultad</strong>
  </div>

  <!-- Memorando -->
  <div class="memorando-section">
    <p>
      <strong>Memorando Nro. UG-DFAP-2025-1384-M.</strong> "Por lo tanto, los docentes podrán presentar como evidencia una impresión (Print) del correo emitido por la Jefatura de Capacitación Docente, en el cual se confirma su participación y aprobación en las jornadas de capacitación. Esta medida busca garantizar la transparencia y continuidad del proceso evaluativo mientras se concluye la emisión formal de los certificados.
    </p>
  </div>

  <!-- Footer con información de contacto -->
  <div class="footer-contact">
    <div class="contact-left">
      Decanato de Formación Académica y Profesional<br>
      <strong>Vicerrectorado Académico - Universidad de Guayaquil</strong>
    </div>
    
    <div class="contact-center">
      <div class="contact-item">
        <span class="icon icon-phone"></span>
        <span>+593 99 446 4019</span>
      </div>
      <div class="contact-item">
        <span class="icon icon-email"></span>
        <span>oswaldo.baquer@ug.edu.ec</span>
      </div>
    </div>
    
    <div class="contact-right">
      <div class="contact-item">
        <span class="icon icon-web"></span>
        <span>www.ug.edu.ec</span>
      </div>
      <div class="contact-item">
        <span class="icon icon-location"></span>
        <span>Campus Ciudadela Universitaria<br>Av. Delta y Av. Kennedy</span>
      </div>
    </div>
  </div>

</div>
</body>
</html>
`;

    const browser = await puppeteer.launch({ 
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      headless: true
    });
    const page = await browser.newPage();

    await page.setRequestInterception(true);
    page.on('request', (req) => {
      req.continue();
    });

    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { 
        top: '15mm', 
        bottom: '15mm', 
        left: '20mm', 
        right: '20mm' 
      }
    });
    
    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Formato_3_Capacitacion_Docente_${envio.id}.pdf"`);
    return res.send(pdfBuffer);

  } catch (err: any) {
    console.error('Error generar PDF:', err);
    return res.status(500).json({ mensaje: 'Error generando PDF' });
  }
}