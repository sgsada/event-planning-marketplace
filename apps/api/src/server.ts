
import app from './app.js';
import { env } from './config/env.js';
import connectDatabase from './config/database.js';

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      console.log(
        `Event Marketplace API running in ${env.NODE_ENV} mode on port ${env.PORT}`,
      );
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
