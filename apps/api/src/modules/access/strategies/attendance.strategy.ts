import { Injectable } from '@nestjs/common';

export interface ScanResult {
  success: boolean;
  type: 'STUDENT' | 'STAFF' | 'ADMIN' | 'UNKNOWN';
  action: 'ENTRY' | 'EXIT' | 'DENIED';
  name: string;
  group?: string;
  message: string;
  sound: 'success' | 'error' | 'warning';
}

@Injectable()
export abstract class AttendanceStrategy {
  abstract readonly type: 'STUDENT' | 'STAFF' | 'ADMIN';
  abstract handleAccess(userId: string, barcode: string, type: 'ENTRY' | 'EXIT'): Promise<ScanResult>;
}
