import { Timestamp } from 'firebase/firestore';

export type FatigueEvent = {
  id: string;
  date: string;
  time: string;
  duration: string; // e.g., "3s"
  userId: string;
  createdAt?: Timestamp;
};
