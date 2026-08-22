import { describe, it, expect } from 'vitest';
import { fallbackAnalyzeItem, fallbackCompareItems } from '../../server/fallbackMatching';
import { runAutomaticMatchingPipeline } from '../../server/matchingService';
import { Report, Match } from '../types';

describe('AI Matching Engine Core Tests', () => {
  // Test 1: The Mandatory User Journey (Positive Match)
  it('identifies strong potential match (>=80%) for matching Black Nike Backpack in Library and creates notification', async () => {
    const lostReport: Report = {
      reportId: 'rep_lost_nike_backpack',
      userId: 'user_student_a',
      userName: 'Alex Rivera (Student A)',
      userEmail: 'alex.rivera@campus.edu',
      type: 'LOST',
      title: 'Black Nike Backpack',
      description: 'Black Nike backpack with a small tear near the left pocket and red keychain attached.',
      category: 'Bags & Luggage',
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62',
      locationId: 'loc_library',
      locationName: 'Central Library',
      date: '2026-08-22',
      time: '10:30',
      status: 'ACTIVE',
      createdAt: '2026-08-22T10:30:00Z',
      updatedAt: '2026-08-22T10:30:00Z',
    };

    const foundReport: Report = {
      reportId: 'rep_found_nike_backpack',
      userId: 'user_student_b',
      userName: 'Sarah Chen (Student B)',
      userEmail: 'sarah.chen@campus.edu',
      type: 'FOUND',
      title: 'Black Nike Backpack',
      description: 'Black Nike backpack found on 1st floor study desk. Has a tear near the zipper pocket and red keychain.',
      category: 'Bags & Luggage',
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62',
      locationId: 'loc_library',
      locationName: 'Central Library',
      date: '2026-08-22',
      time: '10:50',
      status: 'ACTIVE',
      createdAt: '2026-08-22T10:50:00Z',
      updatedAt: '2026-08-22T10:50:00Z',
    };

    const pipelineResult = await runAutomaticMatchingPipeline(
      foundReport,
      [lostReport],
      [],
      80 // 80% threshold
    );

    expect(pipelineResult.matches.length).toBe(1);
    const match = pipelineResult.matches[0];

    // Verify Score is High & Conservative
    expect(match.score).toBeGreaterThanOrEqual(80);
    expect(match.label).toBe('Strong Potential Match');
    expect(match.lostUserId).toBe('user_student_a');
    expect(match.foundUserId).toBe('user_student_b');

    // Verify Automatic In-App Notification was generated for Student A
    expect(pipelineResult.notifications.length).toBe(1);
    const notif = pipelineResult.notifications[0];
    expect(notif.recipientUserId).toBe('user_student_a'); // Sent directly to lost owner
    expect(notif.type).toBe('POTENTIAL_MATCH');
    expect(notif.title).toContain('Potential Match Found');
    expect(notif.message).toContain('Black Nike Backpack');
  });

  // Test 2: Negative Test (Mismatched item & location)
  it('does NOT create high confidence match or notification for mismatched items (Backpack vs Red Bottle)', async () => {
    const lostReport: Report = {
      reportId: 'rep_lost_nike',
      userId: 'user_student_a',
      userName: 'Alex Rivera',
      userEmail: 'alex@campus.edu',
      type: 'LOST',
      title: 'Black Nike Backpack',
      description: 'Black Nike backpack with tear.',
      category: 'Bags & Luggage',
      locationId: 'loc_library',
      locationName: 'Central Library',
      date: '2026-08-22',
      time: '10:30',
      status: 'ACTIVE',
      createdAt: '2026-08-22T10:30:00Z',
      updatedAt: '2026-08-22T10:30:00Z',
    };

    const foundReport: Report = {
      reportId: 'rep_found_bottle',
      userId: 'user_student_b',
      userName: 'Sarah Chen',
      userEmail: 'sarah@campus.edu',
      type: 'FOUND',
      title: 'Red Water Bottle',
      description: 'Red metal hydroflask found on sports track.',
      category: 'Bottles & Tumblers',
      locationId: 'loc_sports',
      locationName: 'Sports Ground',
      date: '2026-08-22',
      time: '15:00',
      status: 'ACTIVE',
      createdAt: '2026-08-22T15:00:00Z',
      updatedAt: '2026-08-22T15:00:00Z',
    };

    const pipelineResult = await runAutomaticMatchingPipeline(
      foundReport,
      [lostReport],
      [],
      80
    );

    // Mismatched categories should be pruned or scored < 50
    expect(pipelineResult.notifications.length).toBe(0);
    if (pipelineResult.matches.length > 0) {
      expect(pipelineResult.matches[0].score).toBeLessThan(50);
    }
  });

  // Test 3: Weak Match Test (Generic Black Backpack without distinctive markings)
  it('conservatively scores generic descriptions without overclaiming (score < 80%)', () => {
    const comparison = fallbackCompareItems({
      lostItem: {
        title: 'Black backpack',
        description: 'Lost a black backpack in the library.',
        category: 'Bags & Luggage',
        locationName: 'Central Library',
        date: '2026-08-22',
        time: '10:30',
      },
      foundItem: {
        title: 'Black backpack',
        description: 'Found a black backpack in the library.',
        category: 'Bags & Luggage',
        locationName: 'Central Library',
        date: '2026-08-22',
        time: '10:50',
      },
    });

    // Sharing only color and category without brand or distinctive marks must not exceed 80%
    expect(comparison.score).toBeLessThan(80);
    expect(comparison.score).toBeGreaterThanOrEqual(50);
    expect(comparison.label).toBe('Possible Match');
  });

  // Test 4: Duplicate Notification Prevention
  it('prevents generating duplicate notifications if report pair was already matched', async () => {
    const lostReport: Report = {
      reportId: 'rep_lost_1',
      userId: 'user_student_a',
      userName: 'Alex',
      userEmail: 'alex@campus.edu',
      type: 'LOST',
      title: 'Black Nike Backpack',
      description: 'Nike bag with distinctive sticker.',
      category: 'Bags & Luggage',
      locationId: 'loc_library',
      locationName: 'Library',
      date: '2026-08-22',
      time: '10:30',
      status: 'ACTIVE',
      createdAt: '2026-08-22T10:30:00Z',
      updatedAt: '2026-08-22T10:30:00Z',
    };

    const foundReport: Report = {
      reportId: 'rep_found_1',
      userId: 'user_student_b',
      userName: 'Sarah',
      userEmail: 'sarah@campus.edu',
      type: 'FOUND',
      title: 'Black Nike Backpack',
      description: 'Nike bag with distinctive sticker.',
      category: 'Bags & Luggage',
      locationId: 'loc_library',
      locationName: 'Library',
      date: '2026-08-22',
      time: '10:50',
      status: 'ACTIVE',
      createdAt: '2026-08-22T10:50:00Z',
      updatedAt: '2026-08-22T10:50:00Z',
    };

    const existingMatch: Match = {
      matchId: 'match_rep_lost_1_rep_found_1',
      lostReportId: 'rep_lost_1',
      foundReportId: 'rep_found_1',
      lostUserId: 'user_student_a',
      foundUserId: 'user_student_b',
      score: 92,
      label: 'Strong Potential Match',
      reasons: ['Brand and sticker match'],
      differences: [],
      recommendation: 'Verify ownership',
      status: 'ACTIVE',
      notificationSent: true,
      notificationSentAt: '2026-08-22T10:50:00Z',
      isAiGenerated: false,
      createdAt: '2026-08-22T10:50:00Z',
      updatedAt: '2026-08-22T10:50:00Z',
    };

    const pipelineResult = await runAutomaticMatchingPipeline(
      foundReport,
      [lostReport],
      [existingMatch], // Match already registered
      80
    );

    // Duplicate match should be suppressed
    expect(pipelineResult.matches.length).toBe(0);
    expect(pipelineResult.notifications.length).toBe(0);
  });

  // Test 5: Bidirectional Matching (New LOST report matches existing FOUND report)
  it('automatically matches in both directions when new LOST report is filed after a FOUND report exists', async () => {
    const existingFoundReport: Report = {
      reportId: 'rep_found_earbuds',
      userId: 'user_student_b',
      userName: 'Sarah Chen',
      userEmail: 'sarah@campus.edu',
      type: 'FOUND',
      title: 'Apple AirPods Pro',
      description: 'Found Apple AirPods in case with clear Spigen clip in Canteen.',
      category: 'Electronics & Gadgets',
      locationId: 'loc_canteen',
      locationName: 'Student Canteen',
      date: '2026-08-21',
      time: '13:15',
      status: 'ACTIVE',
      createdAt: '2026-08-21T13:15:00Z',
      updatedAt: '2026-08-21T13:15:00Z',
    };

    const newLostReport: Report = {
      reportId: 'rep_lost_earbuds',
      userId: 'user_student_a',
      userName: 'Alex Rivera',
      userEmail: 'alex@campus.edu',
      type: 'LOST',
      title: 'Apple AirPods Pro',
      description: 'Lost Apple AirPods Pro with Spigen clip in Canteen.',
      category: 'Electronics & Gadgets',
      locationId: 'loc_canteen',
      locationName: 'Student Canteen',
      date: '2026-08-21',
      time: '13:00',
      status: 'ACTIVE',
      createdAt: '2026-08-22T09:00:00Z',
      updatedAt: '2026-08-22T09:00:00Z',
    };

    const pipelineResult = await runAutomaticMatchingPipeline(
      newLostReport,
      [existingFoundReport],
      [],
      80
    );

    expect(pipelineResult.matches.length).toBe(1);
    expect(pipelineResult.matches[0].score).toBeGreaterThanOrEqual(80);
    expect(pipelineResult.notifications.length).toBe(1);
    expect(pipelineResult.notifications[0].recipientUserId).toBe('user_student_a');
  });
});
