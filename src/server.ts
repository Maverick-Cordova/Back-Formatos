/// <reference path="./types/express.d.ts" />
import express from 'express';
import cors from 'cors';
import globalRouter from '../src/modules/router'

const app = express();
app.use(cors());
app.use(express.json());

// el manejo de todas las rutas
app.use('/api', globalRouter);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});
