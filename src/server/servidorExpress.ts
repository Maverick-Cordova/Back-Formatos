
import express from 'express';

class ServidorExpress {
    app;
    puerto;
    ip;

    constructor() {
        this.app = express();
        this.puerto = 5000;
        this.ip = 'localhost';
    }

    start() {
        this.app.listen(this.puerto, this.ip, () => {
            console.log(`Servidor levantado http://${this.ip}:${this.puerto}`);
        });
    }
}

export default ServidorExpress;