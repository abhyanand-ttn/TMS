const {
  isValidTransition,
  validateStatusTransition,
  getTransitionErrorMessage,
  getAllowedTransitions,
  ALLOWED_TRANSITIONS,
} = require('../../src/utils/statusTransitions');

describe('statusTransitions', () => {
  describe('isValidTransition', () => {
    it.each([
      ['open', 'in_progress', true],
      ['open', 'cancelled', true],
      ['in_progress', 'resolved', true],
      ['in_progress', 'cancelled', true],
      ['resolved', 'closed', true],
    ])('should allow %s -> %s', (from, to, expected) => {
      expect(isValidTransition(from, to)).toBe(expected);
    });

    it.each([
      ['open', 'resolved'],
      ['open', 'closed'],
      ['in_progress', 'open'],
      ['in_progress', 'closed'],
      ['resolved', 'open'],
      ['resolved', 'cancelled'],
      ['closed', 'open'],
      ['cancelled', 'in_progress'],
      ['open', 'open'],
    ])('should reject %s -> %s', (from, to) => {
      expect(isValidTransition(from, to)).toBe(false);
    });
  });

  describe('getAllowedTransitions', () => {
    it('should return allowed targets for open', () => {
      expect(getAllowedTransitions('open')).toEqual(['in_progress', 'cancelled']);
    });

    it('should return empty array for terminal states', () => {
      expect(getAllowedTransitions('closed')).toEqual([]);
      expect(getAllowedTransitions('cancelled')).toEqual([]);
    });
  });

  describe('validateStatusTransition', () => {
    it('should return valid for allowed transitions', () => {
      expect(validateStatusTransition('open', 'in_progress')).toEqual({ valid: true });
    });

    it('should return descriptive error for invalid transitions', () => {
      const result = validateStatusTransition('open', 'closed');

      expect(result.valid).toBe(false);
      expect(result.message).toBe(
        "Invalid status transition from 'Open' to 'Closed'. Allowed transitions: In Progress, Cancelled"
      );
    });

    it('should return error for same status', () => {
      const result = validateStatusTransition('open', 'open');

      expect(result.valid).toBe(false);
      expect(result.message).toBe("Ticket is already in 'Open' status");
    });

    it('should return error for terminal state', () => {
      const result = validateStatusTransition('closed', 'open');

      expect(result.valid).toBe(false);
      expect(result.message).toBe(
        "Cannot change status from 'Closed' because it is a terminal state"
      );
    });
  });

  describe('getTransitionErrorMessage', () => {
    it('should match validateStatusTransition message', () => {
      const from = 'in_progress';
      const to = 'open';

      expect(getTransitionErrorMessage(from, to)).toBe(
        validateStatusTransition(from, to).message
      );
    });
  });

  describe('ALLOWED_TRANSITIONS', () => {
    it('should define exactly the required transitions', () => {
      expect(ALLOWED_TRANSITIONS).toEqual({
        open: ['in_progress', 'cancelled'],
        in_progress: ['resolved', 'cancelled'],
        resolved: ['closed'],
        closed: [],
        cancelled: [],
      });
    });
  });
});
