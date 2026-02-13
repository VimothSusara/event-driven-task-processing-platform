import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 35002);
}
bootstrap().catch((err) => {
  console.error('Error on application bootstrap: ', err);
  process.exit(1);
});
