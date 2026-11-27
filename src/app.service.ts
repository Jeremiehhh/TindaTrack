import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      name: 'TindaTrack API',
      description: 'Sari-Sari Store Inventory and Sales System',
      version: 'v1',
      status: 'running',
    };
  }
}
