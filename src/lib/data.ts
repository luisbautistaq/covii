import type { FatigueEvent } from './types';

// This file is now deprecated as we are using Firestore.
// It is kept for reference or future use if needed.
export const mockFatigueEvents: FatigueEvent[] = [
  { id: '1', date: '2024-07-28', time: '22:15:30', duration: '3s', userId: 'mock-user' },
  { id: '2', date: '2024-07-28', time: '22:45:12', duration: '4s', userId: 'mock-user' },
  { id: '3', date: '2024-07-28', time: '23:10:05', duration: '2s', userId: 'mock-user' },
  { id: '4', date: '2024-07-29', time: '00:05:40', duration: '5s', userId: 'mock-user' },
  { id: '5', date: '2024-07-29', time: '00:05:48', duration: '3s', userId: 'mock-user' },
  { id: '6', date: '2024-07-29', time: '01:20:11', duration: '4s', userId: 'mock-user' },
  { id: '7', date: '2024-07-29', time: '03:30:25', duration: '3s', userId: 'mock-user' },
];
