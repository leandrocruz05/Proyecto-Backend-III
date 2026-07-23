import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import dotenv from "dotenv"
import usersRouter from './routes/users.router.js';
import petsRouter from './routes/pets.router.js';
import adoptionsRouter from './routes/adoption.router.js';
import sessionsRouter from './routes/sessions.router.js';

dotenv.config()
const app = express();
const PORT = process.env.PORT||8080;

app.use(express.json());
app.use(cookieParser());

app.get('/health', (req, res) => {
	res.send({ status: 'success', message: 'API running' });
});

app.use('/api/users',usersRouter);
app.use('/api/pets',petsRouter);
app.use('/api/adoptions',adoptionsRouter);
app.use('/api/sessions',sessionsRouter);

if (process.env.SKIP_DB === 'true') {
	console.log('MongoDB connection skipped (SKIP_DB=true)');
} else if (process.env.MONGO_URI) {
	mongoose.connect(process.env.MONGO_URI)
		.then(() => console.log('MongoDB connected'))
		.catch((error) => console.error('MongoDB connection error:', error.message));
} else {
	console.warn('MONGO_URI is not defined. API started without DB connection.');
}

app.listen(PORT,()=>console.log(`Listening on ${PORT}`))
