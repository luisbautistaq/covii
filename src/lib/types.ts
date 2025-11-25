
import { Timestamp } from 'firebase/firestore';

export type FatigueEvent = {
  id: string;
  date: string;
  time: string;
  duration?: string; // e.g., "3s" - made optional
  userId: string;
  createdAt?: Timestamp;
  // Fields for driving session summary
  totalMicrosleeps?: number;
  totalDrivingTime?: string;
  blinksPerMin?: number;
};
