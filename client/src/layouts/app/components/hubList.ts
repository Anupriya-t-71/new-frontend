export interface HubStats {
  orders: string | number;
  fleet: string;
  onTimeSla: string;
}

export interface HubItem {
  id: string;
  code: string;
  zone?: string;
  name: string;
  address: string;
  stats?: HubStats;
  isPrimary?: boolean;
  isActive?: boolean;
}
