import { AlertingPlatformApp } from './app';

async function main(): Promise<void> {
  const app = new AlertingPlatformApp();
  
  // Handle graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('Received SIGTERM, shutting down gracefully...');
    await app.shutdown();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    console.log('Received SIGINT, shutting down gracefully...');
    await app.shutdown();
    process.exit(0);
  });

  try {
    await app.initialize();
    const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
    app.start(port);
  } catch (error) {
    console.error('Failed to start application:', error);
    process.exit(1);
  }
}

// Start the application
main().catch(console.error);