import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/authRoutes';
import endpointRoutes from './routes/webhookEndpoint.routes';
const db = require('./models');

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use('/auth', authRoutes);
app.use('/api/endpoints', endpointRoutes);

const port = Number(process.env.SERVER_PORT ?? 3000);

async function startServer() {
	try {
		await db.sequelize.authenticate();
		console.log('Database connected successfully');
		app.listen(port, () => {
			console.log('Server Listening on port: ' + port);
		});
	} catch (error) {
		console.error('DB error', error);
		process.exit(1);
	}
}

startServer();
