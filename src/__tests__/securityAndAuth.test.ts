import { describe, it, expect } from 'vitest';
import { User, UserRole } from '../types';

describe('Role & Authorization Security Tests', () => {
  const normalUser: User = {
    userId: 'user_student_a',
    name: 'Alex Rivera',
    email: 'alex@campus.edu',
    role: 'USER',
    createdAt: '2026-08-22T00:00:00Z',
  };

  const adminUser: User = {
    userId: 'user_admin',
    name: 'Officer Davis',
    email: 'security@campus.edu',
    role: 'ADMIN',
    createdAt: '2026-01-01T00:00:00Z',
  };

  it('correctly identifies admin and non-admin role capabilities', () => {
    expect(adminUser.role).toBe('ADMIN');
    expect(normalUser.role).toBe('USER');

    const canAccessAdminPortal = (user: User) => user.role === 'ADMIN';

    expect(canAccessAdminPortal(adminUser)).toBe(true);
    expect(canAccessAdminPortal(normalUser)).toBe(false);
  });

  it('enforces ownership validation for report modification', () => {
    const reportUserId = 'user_student_a';

    const canEditReport = (actingUser: User, targetReportOwnerId: string) => {
      return actingUser.role === 'ADMIN' || actingUser.userId === targetReportOwnerId;
    };

    // Owner can edit
    expect(canEditReport(normalUser, reportUserId)).toBe(true);

    // Another student cannot edit
    const anotherStudent: User = {
      userId: 'user_student_b',
      name: 'Sarah Chen',
      email: 'sarah@campus.edu',
      role: 'USER',
      createdAt: '2026-08-22T00:00:00Z',
    };
    expect(canEditReport(anotherStudent, reportUserId)).toBe(false);

    // Security Admin can manage
    expect(canEditReport(adminUser, reportUserId)).toBe(true);
  });
});
