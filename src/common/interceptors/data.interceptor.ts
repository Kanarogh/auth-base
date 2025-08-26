import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class DataInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Só aplica para HTTP (ignora caso use microservices/websockets)
    if (context.getType() !== 'http') return next.handle();

    return next.handle().pipe(
      map((payload) => {
        // Mantém respostas 204 (void) SEM corpo
        if (payload === undefined || payload === null) return payload;

        // Mantém downloads/streams sem envelopar
        if (payload instanceof StreamableFile) return payload;

        // Envelopa o restante
        return { data: payload };
      }),
    );
  }
}
