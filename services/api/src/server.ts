import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { specs } from './swagger';
import { router as authRouter } from './routes/auth';
import { router as usersRouter } from './routes/users';
import { router as providersRouter } from './routes/providers';
import { router as servicesRouter } from './routes/services';
import { router as bookingsRouter } from './routes/bookings';
import { router as citiesRouter } from './routes/cities';
import { router as walletRouter } from './routes/wallet';
import { router as rewardsRouter } from './routes/rewards';
import { router as discountsRouter } from './routes/discounts';
import { router as chatsRouter } from './routes/chats';
import { router as ratingsRouter } from './routes/ratings';
import { router as trainingRouter } from './routes/training';
import { router as adminRouter } from './routes/admin';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (_req: express.Request, res: express.Response) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/providers', providersRouter);
app.use('/api/services', servicesRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/cities', citiesRouter);
app.use('/api/wallet', walletRouter);
app.use('/api/rewards', rewardsRouter);
app.use('/api/discounts', discountsRouter);
app.use('/api/chats', chatsRouter);
app.use('/api/ratings', ratingsRouter);
app.use('/api/training', trainingRouter);
app.use('/api/admin', adminRouter);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(specs));

export default app;
