export interface AdminNotificationLog extends Record<string, unknown> {
  _id: string;
  title: string;
  body: string;
  target: string;
  recipientCount: number;
  successCount?: number;
  failedCount?: number;
  totalTargetedCount?: number;
  sentBy?: {
    _id: string;
    name: string;
    email?: string;
  };
  sentByName?: string;
  status: 'sent' | 'partial_failure' | 'failed' | 'no_tokens';
  createdAt: string | Date;
}

export interface AdminBanner extends Record<string, unknown> {
  _id: string;
  title: string;
  imageUrl: string;
  targetUrl?: string;
  order: number;
  isActive: boolean;
  createdAt: string | Date;
}

export interface NotificationSendResult {
  message: string;
  data: {
    log: AdminNotificationLog;
    metrics: {
      totalTargeted: number;
      successCount: number;
      failedCount: number;
      invalidTokensRemoved: number;
    };
  };
}
