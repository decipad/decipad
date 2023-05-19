export interface MessageData {
  type: 'log' | 'error' | 'success' | undefined;
  message: any;
}
