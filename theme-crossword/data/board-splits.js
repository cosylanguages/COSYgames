(function (root) {
  'use strict';

  // A few A1 levels have many three- and four-letter words. These index
  // groupings keep both mini-grids easy to interlock; other levels use the
  // default first-ten / second-ten split.
  root.COSY_CROSSWORD_BOARD_SPLITS = {
    jobs: {
      0: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [11, 12, 13, 14, 15, 16, 17, 18, 19]]
    },
    weather: {
      0: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [11, 12, 13, 14, 15, 16, 17, 18, 19]]
    },
    travel: {
      0: [
        [5, 15, 17, 6, 2, 9, 16, 11, 0, 12],
        [14, 19, 8, 7, 13, 18, 3, 4, 10, 1]
      ]
    },
    animals: {
      0: [
        [10, 2, 14, 13, 0, 1, 19, 6],
        [9, 4, 11, 17, 7, 12, 8, 18, 15, 5, 16, 3]
      ]
    },
    sports: {
      0: [
        [6, 18, 2, 19, 3, 10, 12, 17, 9, 14],
        [15, 5, 4, 11, 7, 16, 0, 13, 8, 1]
      ]
    },
    shopping: {
      0: [
        [2, 0, 11, 14, 5, 10, 16, 8, 19, 3],
        [7, 9, 13, 15, 18, 4, 6, 1, 17, 12]
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
