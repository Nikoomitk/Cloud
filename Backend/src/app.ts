import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { corsOptions } from './config/corsOptions';
import { errorHandler } from './middleware/errorHandler';
import { userRouter } from './routes/user';
import { loginRouter } from './routes/login';
import { noteRouter } from './routes/note';
import { fileRouter } from './routes/file';

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors(corsOptions));

// Routes
app.use('/api/user', userRouter);
app.use('/api/login', loginRouter);
app.use('/api/note', noteRouter);
app.use('/api/file', fileRouter);

// Global Error-Handler
app.use(errorHandler);

export default app;
