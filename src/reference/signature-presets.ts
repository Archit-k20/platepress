export type SignaturePreset = {
  name: string;
  pages: number;
  sheetCount: number;
  workStyle: string;
  nesting: string;
  allowBlanks: boolean;
  trimMicrons: { width: number; height: number };
  panels: { sheet: string; outerPair: number[]; innerPair: number[] }[];
};

export const SIGNATURE_PRESETS: SignaturePreset[] = [
  {
    "name": "8pp-nested-1",
    "pages": 8,
    "sheetCount": 2,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148160,
      "height": 210120
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          8,
          1
        ],
        "innerPair": [
          2,
          7
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          7,
          2
        ],
        "innerPair": [
          3,
          6
        ]
      }
    ]
  },
  {
    "name": "8pp-half-fold-2",
    "pages": 8,
    "sheetCount": 2,
    "workStyle": "work-and-tumble",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148160,
      "height": 210120
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          8,
          1
        ],
        "innerPair": [
          2,
          7
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          7,
          2
        ],
        "innerPair": [
          3,
          6
        ]
      }
    ]
  },
  {
    "name": "8pp-quarter-fold-3",
    "pages": 8,
    "sheetCount": 2,
    "workStyle": "work-and-tumble",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148160,
      "height": 210120
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          8,
          1
        ],
        "innerPair": [
          2,
          7
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          7,
          2
        ],
        "innerPair": [
          3,
          6
        ]
      }
    ]
  },
  {
    "name": "12pp-quarter-fold-1",
    "pages": 12,
    "sheetCount": 3,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148240,
      "height": 210180
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          12,
          1
        ],
        "innerPair": [
          2,
          11
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          11,
          2
        ],
        "innerPair": [
          3,
          10
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          10,
          3
        ],
        "innerPair": [
          4,
          9
        ]
      }
    ]
  },
  {
    "name": "12pp-nested-2",
    "pages": 12,
    "sheetCount": 3,
    "workStyle": "sheetwise",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148240,
      "height": 210180
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          12,
          1
        ],
        "innerPair": [
          2,
          11
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          11,
          2
        ],
        "innerPair": [
          3,
          10
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          10,
          3
        ],
        "innerPair": [
          4,
          9
        ]
      }
    ]
  },
  {
    "name": "12pp-half-fold-3",
    "pages": 12,
    "sheetCount": 3,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148240,
      "height": 210180
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          12,
          1
        ],
        "innerPair": [
          2,
          11
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          11,
          2
        ],
        "innerPair": [
          3,
          10
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          10,
          3
        ],
        "innerPair": [
          4,
          9
        ]
      }
    ]
  },
  {
    "name": "16pp-quarter-fold-1",
    "pages": 16,
    "sheetCount": 4,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148320,
      "height": 210240
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          16,
          1
        ],
        "innerPair": [
          2,
          15
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          15,
          2
        ],
        "innerPair": [
          3,
          14
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          14,
          3
        ],
        "innerPair": [
          4,
          13
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          13,
          4
        ],
        "innerPair": [
          5,
          12
        ]
      }
    ]
  },
  {
    "name": "16pp-half-fold-2",
    "pages": 16,
    "sheetCount": 4,
    "workStyle": "work-and-tumble",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148320,
      "height": 210240
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          16,
          1
        ],
        "innerPair": [
          2,
          15
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          15,
          2
        ],
        "innerPair": [
          3,
          14
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          14,
          3
        ],
        "innerPair": [
          4,
          13
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          13,
          4
        ],
        "innerPair": [
          5,
          12
        ]
      }
    ]
  },
  {
    "name": "16pp-half-fold-3",
    "pages": 16,
    "sheetCount": 4,
    "workStyle": "work-and-turn",
    "nesting": "foot-to-foot",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148320,
      "height": 210240
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          16,
          1
        ],
        "innerPair": [
          2,
          15
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          15,
          2
        ],
        "innerPair": [
          3,
          14
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          14,
          3
        ],
        "innerPair": [
          4,
          13
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          13,
          4
        ],
        "innerPair": [
          5,
          12
        ]
      }
    ]
  },
  {
    "name": "20pp-nested-1",
    "pages": 20,
    "sheetCount": 5,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148400,
      "height": 210300
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          20,
          1
        ],
        "innerPair": [
          2,
          19
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          19,
          2
        ],
        "innerPair": [
          3,
          18
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          18,
          3
        ],
        "innerPair": [
          4,
          17
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          17,
          4
        ],
        "innerPair": [
          5,
          16
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          16,
          5
        ],
        "innerPair": [
          6,
          15
        ]
      }
    ]
  },
  {
    "name": "20pp-half-fold-2",
    "pages": 20,
    "sheetCount": 5,
    "workStyle": "work-and-turn",
    "nesting": "outside-in",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148400,
      "height": 210300
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          20,
          1
        ],
        "innerPair": [
          2,
          19
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          19,
          2
        ],
        "innerPair": [
          3,
          18
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          18,
          3
        ],
        "innerPair": [
          4,
          17
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          17,
          4
        ],
        "innerPair": [
          5,
          16
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          16,
          5
        ],
        "innerPair": [
          6,
          15
        ]
      }
    ]
  },
  {
    "name": "20pp-half-fold-3",
    "pages": 20,
    "sheetCount": 5,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148400,
      "height": 210300
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          20,
          1
        ],
        "innerPair": [
          2,
          19
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          19,
          2
        ],
        "innerPair": [
          3,
          18
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          18,
          3
        ],
        "innerPair": [
          4,
          17
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          17,
          4
        ],
        "innerPair": [
          5,
          16
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          16,
          5
        ],
        "innerPair": [
          6,
          15
        ]
      }
    ]
  },
  {
    "name": "24pp-half-fold-1",
    "pages": 24,
    "sheetCount": 6,
    "workStyle": "work-and-tumble",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148480,
      "height": 210360
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          24,
          1
        ],
        "innerPair": [
          2,
          23
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          23,
          2
        ],
        "innerPair": [
          3,
          22
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          22,
          3
        ],
        "innerPair": [
          4,
          21
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          21,
          4
        ],
        "innerPair": [
          5,
          20
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          20,
          5
        ],
        "innerPair": [
          6,
          19
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          19,
          6
        ],
        "innerPair": [
          7,
          18
        ]
      }
    ]
  },
  {
    "name": "24pp-half-fold-2",
    "pages": 24,
    "sheetCount": 6,
    "workStyle": "work-and-turn",
    "nesting": "foot-to-foot",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148480,
      "height": 210360
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          24,
          1
        ],
        "innerPair": [
          2,
          23
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          23,
          2
        ],
        "innerPair": [
          3,
          22
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          22,
          3
        ],
        "innerPair": [
          4,
          21
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          21,
          4
        ],
        "innerPair": [
          5,
          20
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          20,
          5
        ],
        "innerPair": [
          6,
          19
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          19,
          6
        ],
        "innerPair": [
          7,
          18
        ]
      }
    ]
  },
  {
    "name": "24pp-nested-3",
    "pages": 24,
    "sheetCount": 6,
    "workStyle": "work-and-tumble",
    "nesting": "foot-to-foot",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148480,
      "height": 210360
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          24,
          1
        ],
        "innerPair": [
          2,
          23
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          23,
          2
        ],
        "innerPair": [
          3,
          22
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          22,
          3
        ],
        "innerPair": [
          4,
          21
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          21,
          4
        ],
        "innerPair": [
          5,
          20
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          20,
          5
        ],
        "innerPair": [
          6,
          19
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          19,
          6
        ],
        "innerPair": [
          7,
          18
        ]
      }
    ]
  },
  {
    "name": "28pp-half-fold-1",
    "pages": 28,
    "sheetCount": 7,
    "workStyle": "work-and-turn",
    "nesting": "foot-to-foot",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148560,
      "height": 210420
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          28,
          1
        ],
        "innerPair": [
          2,
          27
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          27,
          2
        ],
        "innerPair": [
          3,
          26
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          26,
          3
        ],
        "innerPair": [
          4,
          25
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          25,
          4
        ],
        "innerPair": [
          5,
          24
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          24,
          5
        ],
        "innerPair": [
          6,
          23
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          23,
          6
        ],
        "innerPair": [
          7,
          22
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          22,
          7
        ],
        "innerPair": [
          8,
          21
        ]
      }
    ]
  },
  {
    "name": "28pp-nested-2",
    "pages": 28,
    "sheetCount": 7,
    "workStyle": "sheetwise",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148560,
      "height": 210420
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          28,
          1
        ],
        "innerPair": [
          2,
          27
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          27,
          2
        ],
        "innerPair": [
          3,
          26
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          26,
          3
        ],
        "innerPair": [
          4,
          25
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          25,
          4
        ],
        "innerPair": [
          5,
          24
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          24,
          5
        ],
        "innerPair": [
          6,
          23
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          23,
          6
        ],
        "innerPair": [
          7,
          22
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          22,
          7
        ],
        "innerPair": [
          8,
          21
        ]
      }
    ]
  },
  {
    "name": "28pp-quarter-fold-3",
    "pages": 28,
    "sheetCount": 7,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148560,
      "height": 210420
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          28,
          1
        ],
        "innerPair": [
          2,
          27
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          27,
          2
        ],
        "innerPair": [
          3,
          26
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          26,
          3
        ],
        "innerPair": [
          4,
          25
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          25,
          4
        ],
        "innerPair": [
          5,
          24
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          24,
          5
        ],
        "innerPair": [
          6,
          23
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          23,
          6
        ],
        "innerPair": [
          7,
          22
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          22,
          7
        ],
        "innerPair": [
          8,
          21
        ]
      }
    ]
  },
  {
    "name": "32pp-quarter-fold-1",
    "pages": 32,
    "sheetCount": 8,
    "workStyle": "work-and-tumble",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148640,
      "height": 210480
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          32,
          1
        ],
        "innerPair": [
          2,
          31
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          31,
          2
        ],
        "innerPair": [
          3,
          30
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          30,
          3
        ],
        "innerPair": [
          4,
          29
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          29,
          4
        ],
        "innerPair": [
          5,
          28
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          28,
          5
        ],
        "innerPair": [
          6,
          27
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          27,
          6
        ],
        "innerPair": [
          7,
          26
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          26,
          7
        ],
        "innerPair": [
          8,
          25
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          25,
          8
        ],
        "innerPair": [
          9,
          24
        ]
      }
    ]
  },
  {
    "name": "32pp-nested-2",
    "pages": 32,
    "sheetCount": 8,
    "workStyle": "work-and-turn",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148640,
      "height": 210480
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          32,
          1
        ],
        "innerPair": [
          2,
          31
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          31,
          2
        ],
        "innerPair": [
          3,
          30
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          30,
          3
        ],
        "innerPair": [
          4,
          29
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          29,
          4
        ],
        "innerPair": [
          5,
          28
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          28,
          5
        ],
        "innerPair": [
          6,
          27
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          27,
          6
        ],
        "innerPair": [
          7,
          26
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          26,
          7
        ],
        "innerPair": [
          8,
          25
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          25,
          8
        ],
        "innerPair": [
          9,
          24
        ]
      }
    ]
  },
  {
    "name": "32pp-quarter-fold-3",
    "pages": 32,
    "sheetCount": 8,
    "workStyle": "work-and-tumble",
    "nesting": "head-to-head",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148640,
      "height": 210480
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          32,
          1
        ],
        "innerPair": [
          2,
          31
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          31,
          2
        ],
        "innerPair": [
          3,
          30
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          30,
          3
        ],
        "innerPair": [
          4,
          29
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          29,
          4
        ],
        "innerPair": [
          5,
          28
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          28,
          5
        ],
        "innerPair": [
          6,
          27
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          27,
          6
        ],
        "innerPair": [
          7,
          26
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          26,
          7
        ],
        "innerPair": [
          8,
          25
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          25,
          8
        ],
        "innerPair": [
          9,
          24
        ]
      }
    ]
  },
  {
    "name": "36pp-nested-1",
    "pages": 36,
    "sheetCount": 9,
    "workStyle": "work-and-tumble",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148720,
      "height": 210540
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          36,
          1
        ],
        "innerPair": [
          2,
          35
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          35,
          2
        ],
        "innerPair": [
          3,
          34
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          34,
          3
        ],
        "innerPair": [
          4,
          33
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          33,
          4
        ],
        "innerPair": [
          5,
          32
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          32,
          5
        ],
        "innerPair": [
          6,
          31
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          31,
          6
        ],
        "innerPair": [
          7,
          30
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          30,
          7
        ],
        "innerPair": [
          8,
          29
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          29,
          8
        ],
        "innerPair": [
          9,
          28
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          28,
          9
        ],
        "innerPair": [
          10,
          27
        ]
      }
    ]
  },
  {
    "name": "36pp-quarter-fold-2",
    "pages": 36,
    "sheetCount": 9,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148720,
      "height": 210540
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          36,
          1
        ],
        "innerPair": [
          2,
          35
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          35,
          2
        ],
        "innerPair": [
          3,
          34
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          34,
          3
        ],
        "innerPair": [
          4,
          33
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          33,
          4
        ],
        "innerPair": [
          5,
          32
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          32,
          5
        ],
        "innerPair": [
          6,
          31
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          31,
          6
        ],
        "innerPair": [
          7,
          30
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          30,
          7
        ],
        "innerPair": [
          8,
          29
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          29,
          8
        ],
        "innerPair": [
          9,
          28
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          28,
          9
        ],
        "innerPair": [
          10,
          27
        ]
      }
    ]
  },
  {
    "name": "36pp-quarter-fold-3",
    "pages": 36,
    "sheetCount": 9,
    "workStyle": "work-and-turn",
    "nesting": "foot-to-foot",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148720,
      "height": 210540
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          36,
          1
        ],
        "innerPair": [
          2,
          35
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          35,
          2
        ],
        "innerPair": [
          3,
          34
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          34,
          3
        ],
        "innerPair": [
          4,
          33
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          33,
          4
        ],
        "innerPair": [
          5,
          32
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          32,
          5
        ],
        "innerPair": [
          6,
          31
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          31,
          6
        ],
        "innerPair": [
          7,
          30
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          30,
          7
        ],
        "innerPair": [
          8,
          29
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          29,
          8
        ],
        "innerPair": [
          9,
          28
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          28,
          9
        ],
        "innerPair": [
          10,
          27
        ]
      }
    ]
  },
  {
    "name": "40pp-quarter-fold-1",
    "pages": 40,
    "sheetCount": 10,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148800,
      "height": 210600
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          40,
          1
        ],
        "innerPair": [
          2,
          39
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          39,
          2
        ],
        "innerPair": [
          3,
          38
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          38,
          3
        ],
        "innerPair": [
          4,
          37
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          37,
          4
        ],
        "innerPair": [
          5,
          36
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          36,
          5
        ],
        "innerPair": [
          6,
          35
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          35,
          6
        ],
        "innerPair": [
          7,
          34
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          34,
          7
        ],
        "innerPair": [
          8,
          33
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          33,
          8
        ],
        "innerPair": [
          9,
          32
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          32,
          9
        ],
        "innerPair": [
          10,
          31
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          31,
          10
        ],
        "innerPair": [
          11,
          30
        ]
      }
    ]
  },
  {
    "name": "40pp-quarter-fold-2",
    "pages": 40,
    "sheetCount": 10,
    "workStyle": "sheetwise",
    "nesting": "head-to-head",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148800,
      "height": 210600
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          40,
          1
        ],
        "innerPair": [
          2,
          39
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          39,
          2
        ],
        "innerPair": [
          3,
          38
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          38,
          3
        ],
        "innerPair": [
          4,
          37
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          37,
          4
        ],
        "innerPair": [
          5,
          36
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          36,
          5
        ],
        "innerPair": [
          6,
          35
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          35,
          6
        ],
        "innerPair": [
          7,
          34
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          34,
          7
        ],
        "innerPair": [
          8,
          33
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          33,
          8
        ],
        "innerPair": [
          9,
          32
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          32,
          9
        ],
        "innerPair": [
          10,
          31
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          31,
          10
        ],
        "innerPair": [
          11,
          30
        ]
      }
    ]
  },
  {
    "name": "40pp-nested-3",
    "pages": 40,
    "sheetCount": 10,
    "workStyle": "work-and-tumble",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148800,
      "height": 210600
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          40,
          1
        ],
        "innerPair": [
          2,
          39
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          39,
          2
        ],
        "innerPair": [
          3,
          38
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          38,
          3
        ],
        "innerPair": [
          4,
          37
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          37,
          4
        ],
        "innerPair": [
          5,
          36
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          36,
          5
        ],
        "innerPair": [
          6,
          35
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          35,
          6
        ],
        "innerPair": [
          7,
          34
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          34,
          7
        ],
        "innerPair": [
          8,
          33
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          33,
          8
        ],
        "innerPair": [
          9,
          32
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          32,
          9
        ],
        "innerPair": [
          10,
          31
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          31,
          10
        ],
        "innerPair": [
          11,
          30
        ]
      }
    ]
  },
  {
    "name": "44pp-half-fold-1",
    "pages": 44,
    "sheetCount": 11,
    "workStyle": "work-and-tumble",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148880,
      "height": 210660
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          44,
          1
        ],
        "innerPair": [
          2,
          43
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          43,
          2
        ],
        "innerPair": [
          3,
          42
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          42,
          3
        ],
        "innerPair": [
          4,
          41
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          41,
          4
        ],
        "innerPair": [
          5,
          40
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          40,
          5
        ],
        "innerPair": [
          6,
          39
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          39,
          6
        ],
        "innerPair": [
          7,
          38
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          38,
          7
        ],
        "innerPair": [
          8,
          37
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          37,
          8
        ],
        "innerPair": [
          9,
          36
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          36,
          9
        ],
        "innerPair": [
          10,
          35
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          35,
          10
        ],
        "innerPair": [
          11,
          34
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          34,
          11
        ],
        "innerPair": [
          12,
          33
        ]
      }
    ]
  },
  {
    "name": "44pp-quarter-fold-2",
    "pages": 44,
    "sheetCount": 11,
    "workStyle": "work-and-turn",
    "nesting": "outside-in",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148880,
      "height": 210660
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          44,
          1
        ],
        "innerPair": [
          2,
          43
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          43,
          2
        ],
        "innerPair": [
          3,
          42
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          42,
          3
        ],
        "innerPair": [
          4,
          41
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          41,
          4
        ],
        "innerPair": [
          5,
          40
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          40,
          5
        ],
        "innerPair": [
          6,
          39
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          39,
          6
        ],
        "innerPair": [
          7,
          38
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          38,
          7
        ],
        "innerPair": [
          8,
          37
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          37,
          8
        ],
        "innerPair": [
          9,
          36
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          36,
          9
        ],
        "innerPair": [
          10,
          35
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          35,
          10
        ],
        "innerPair": [
          11,
          34
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          34,
          11
        ],
        "innerPair": [
          12,
          33
        ]
      }
    ]
  },
  {
    "name": "44pp-nested-3",
    "pages": 44,
    "sheetCount": 11,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148880,
      "height": 210660
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          44,
          1
        ],
        "innerPair": [
          2,
          43
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          43,
          2
        ],
        "innerPair": [
          3,
          42
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          42,
          3
        ],
        "innerPair": [
          4,
          41
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          41,
          4
        ],
        "innerPair": [
          5,
          40
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          40,
          5
        ],
        "innerPair": [
          6,
          39
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          39,
          6
        ],
        "innerPair": [
          7,
          38
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          38,
          7
        ],
        "innerPair": [
          8,
          37
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          37,
          8
        ],
        "innerPair": [
          9,
          36
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          36,
          9
        ],
        "innerPair": [
          10,
          35
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          35,
          10
        ],
        "innerPair": [
          11,
          34
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          34,
          11
        ],
        "innerPair": [
          12,
          33
        ]
      }
    ]
  },
  {
    "name": "48pp-half-fold-1",
    "pages": 48,
    "sheetCount": 12,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148960,
      "height": 210720
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          48,
          1
        ],
        "innerPair": [
          2,
          47
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          47,
          2
        ],
        "innerPair": [
          3,
          46
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          46,
          3
        ],
        "innerPair": [
          4,
          45
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          45,
          4
        ],
        "innerPair": [
          5,
          44
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          44,
          5
        ],
        "innerPair": [
          6,
          43
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          43,
          6
        ],
        "innerPair": [
          7,
          42
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          42,
          7
        ],
        "innerPair": [
          8,
          41
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          41,
          8
        ],
        "innerPair": [
          9,
          40
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          40,
          9
        ],
        "innerPair": [
          10,
          39
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          39,
          10
        ],
        "innerPair": [
          11,
          38
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          38,
          11
        ],
        "innerPair": [
          12,
          37
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          37,
          12
        ],
        "innerPair": [
          13,
          36
        ]
      }
    ]
  },
  {
    "name": "48pp-quarter-fold-2",
    "pages": 48,
    "sheetCount": 12,
    "workStyle": "work-and-turn",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 148960,
      "height": 210720
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          48,
          1
        ],
        "innerPair": [
          2,
          47
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          47,
          2
        ],
        "innerPair": [
          3,
          46
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          46,
          3
        ],
        "innerPair": [
          4,
          45
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          45,
          4
        ],
        "innerPair": [
          5,
          44
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          44,
          5
        ],
        "innerPair": [
          6,
          43
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          43,
          6
        ],
        "innerPair": [
          7,
          42
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          42,
          7
        ],
        "innerPair": [
          8,
          41
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          41,
          8
        ],
        "innerPair": [
          9,
          40
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          40,
          9
        ],
        "innerPair": [
          10,
          39
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          39,
          10
        ],
        "innerPair": [
          11,
          38
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          38,
          11
        ],
        "innerPair": [
          12,
          37
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          37,
          12
        ],
        "innerPair": [
          13,
          36
        ]
      }
    ]
  },
  {
    "name": "48pp-half-fold-3",
    "pages": 48,
    "sheetCount": 12,
    "workStyle": "sheetwise",
    "nesting": "head-to-head",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 148960,
      "height": 210720
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          48,
          1
        ],
        "innerPair": [
          2,
          47
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          47,
          2
        ],
        "innerPair": [
          3,
          46
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          46,
          3
        ],
        "innerPair": [
          4,
          45
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          45,
          4
        ],
        "innerPair": [
          5,
          44
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          44,
          5
        ],
        "innerPair": [
          6,
          43
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          43,
          6
        ],
        "innerPair": [
          7,
          42
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          42,
          7
        ],
        "innerPair": [
          8,
          41
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          41,
          8
        ],
        "innerPair": [
          9,
          40
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          40,
          9
        ],
        "innerPair": [
          10,
          39
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          39,
          10
        ],
        "innerPair": [
          11,
          38
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          38,
          11
        ],
        "innerPair": [
          12,
          37
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          37,
          12
        ],
        "innerPair": [
          13,
          36
        ]
      }
    ]
  },
  {
    "name": "52pp-half-fold-1",
    "pages": 52,
    "sheetCount": 13,
    "workStyle": "work-and-turn",
    "nesting": "outside-in",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149040,
      "height": 210780
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          52,
          1
        ],
        "innerPair": [
          2,
          51
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          51,
          2
        ],
        "innerPair": [
          3,
          50
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          50,
          3
        ],
        "innerPair": [
          4,
          49
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          49,
          4
        ],
        "innerPair": [
          5,
          48
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          48,
          5
        ],
        "innerPair": [
          6,
          47
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          47,
          6
        ],
        "innerPair": [
          7,
          46
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          46,
          7
        ],
        "innerPair": [
          8,
          45
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          45,
          8
        ],
        "innerPair": [
          9,
          44
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          44,
          9
        ],
        "innerPair": [
          10,
          43
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          43,
          10
        ],
        "innerPair": [
          11,
          42
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          42,
          11
        ],
        "innerPair": [
          12,
          41
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          41,
          12
        ],
        "innerPair": [
          13,
          40
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          40,
          13
        ],
        "innerPair": [
          14,
          39
        ]
      }
    ]
  },
  {
    "name": "52pp-half-fold-2",
    "pages": 52,
    "sheetCount": 13,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149040,
      "height": 210780
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          52,
          1
        ],
        "innerPair": [
          2,
          51
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          51,
          2
        ],
        "innerPair": [
          3,
          50
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          50,
          3
        ],
        "innerPair": [
          4,
          49
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          49,
          4
        ],
        "innerPair": [
          5,
          48
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          48,
          5
        ],
        "innerPair": [
          6,
          47
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          47,
          6
        ],
        "innerPair": [
          7,
          46
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          46,
          7
        ],
        "innerPair": [
          8,
          45
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          45,
          8
        ],
        "innerPair": [
          9,
          44
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          44,
          9
        ],
        "innerPair": [
          10,
          43
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          43,
          10
        ],
        "innerPair": [
          11,
          42
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          42,
          11
        ],
        "innerPair": [
          12,
          41
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          41,
          12
        ],
        "innerPair": [
          13,
          40
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          40,
          13
        ],
        "innerPair": [
          14,
          39
        ]
      }
    ]
  },
  {
    "name": "52pp-nested-3",
    "pages": 52,
    "sheetCount": 13,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149040,
      "height": 210780
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          52,
          1
        ],
        "innerPair": [
          2,
          51
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          51,
          2
        ],
        "innerPair": [
          3,
          50
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          50,
          3
        ],
        "innerPair": [
          4,
          49
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          49,
          4
        ],
        "innerPair": [
          5,
          48
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          48,
          5
        ],
        "innerPair": [
          6,
          47
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          47,
          6
        ],
        "innerPair": [
          7,
          46
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          46,
          7
        ],
        "innerPair": [
          8,
          45
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          45,
          8
        ],
        "innerPair": [
          9,
          44
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          44,
          9
        ],
        "innerPair": [
          10,
          43
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          43,
          10
        ],
        "innerPair": [
          11,
          42
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          42,
          11
        ],
        "innerPair": [
          12,
          41
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          41,
          12
        ],
        "innerPair": [
          13,
          40
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          40,
          13
        ],
        "innerPair": [
          14,
          39
        ]
      }
    ]
  },
  {
    "name": "56pp-quarter-fold-1",
    "pages": 56,
    "sheetCount": 14,
    "workStyle": "work-and-tumble",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149120,
      "height": 210840
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          56,
          1
        ],
        "innerPair": [
          2,
          55
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          55,
          2
        ],
        "innerPair": [
          3,
          54
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          54,
          3
        ],
        "innerPair": [
          4,
          53
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          53,
          4
        ],
        "innerPair": [
          5,
          52
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          52,
          5
        ],
        "innerPair": [
          6,
          51
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          51,
          6
        ],
        "innerPair": [
          7,
          50
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          50,
          7
        ],
        "innerPair": [
          8,
          49
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          49,
          8
        ],
        "innerPair": [
          9,
          48
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          48,
          9
        ],
        "innerPair": [
          10,
          47
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          47,
          10
        ],
        "innerPair": [
          11,
          46
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          46,
          11
        ],
        "innerPair": [
          12,
          45
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          45,
          12
        ],
        "innerPair": [
          13,
          44
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          44,
          13
        ],
        "innerPair": [
          14,
          43
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          43,
          14
        ],
        "innerPair": [
          15,
          42
        ]
      }
    ]
  },
  {
    "name": "56pp-half-fold-2",
    "pages": 56,
    "sheetCount": 14,
    "workStyle": "sheetwise",
    "nesting": "head-to-head",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149120,
      "height": 210840
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          56,
          1
        ],
        "innerPair": [
          2,
          55
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          55,
          2
        ],
        "innerPair": [
          3,
          54
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          54,
          3
        ],
        "innerPair": [
          4,
          53
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          53,
          4
        ],
        "innerPair": [
          5,
          52
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          52,
          5
        ],
        "innerPair": [
          6,
          51
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          51,
          6
        ],
        "innerPair": [
          7,
          50
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          50,
          7
        ],
        "innerPair": [
          8,
          49
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          49,
          8
        ],
        "innerPair": [
          9,
          48
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          48,
          9
        ],
        "innerPair": [
          10,
          47
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          47,
          10
        ],
        "innerPair": [
          11,
          46
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          46,
          11
        ],
        "innerPair": [
          12,
          45
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          45,
          12
        ],
        "innerPair": [
          13,
          44
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          44,
          13
        ],
        "innerPair": [
          14,
          43
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          43,
          14
        ],
        "innerPair": [
          15,
          42
        ]
      }
    ]
  },
  {
    "name": "56pp-half-fold-3",
    "pages": 56,
    "sheetCount": 14,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149120,
      "height": 210840
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          56,
          1
        ],
        "innerPair": [
          2,
          55
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          55,
          2
        ],
        "innerPair": [
          3,
          54
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          54,
          3
        ],
        "innerPair": [
          4,
          53
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          53,
          4
        ],
        "innerPair": [
          5,
          52
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          52,
          5
        ],
        "innerPair": [
          6,
          51
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          51,
          6
        ],
        "innerPair": [
          7,
          50
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          50,
          7
        ],
        "innerPair": [
          8,
          49
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          49,
          8
        ],
        "innerPair": [
          9,
          48
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          48,
          9
        ],
        "innerPair": [
          10,
          47
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          47,
          10
        ],
        "innerPair": [
          11,
          46
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          46,
          11
        ],
        "innerPair": [
          12,
          45
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          45,
          12
        ],
        "innerPair": [
          13,
          44
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          44,
          13
        ],
        "innerPair": [
          14,
          43
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          43,
          14
        ],
        "innerPair": [
          15,
          42
        ]
      }
    ]
  },
  {
    "name": "60pp-nested-1",
    "pages": 60,
    "sheetCount": 15,
    "workStyle": "sheetwise",
    "nesting": "outside-in",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149200,
      "height": 210900
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          60,
          1
        ],
        "innerPair": [
          2,
          59
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          59,
          2
        ],
        "innerPair": [
          3,
          58
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          58,
          3
        ],
        "innerPair": [
          4,
          57
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          57,
          4
        ],
        "innerPair": [
          5,
          56
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          56,
          5
        ],
        "innerPair": [
          6,
          55
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          55,
          6
        ],
        "innerPair": [
          7,
          54
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          54,
          7
        ],
        "innerPair": [
          8,
          53
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          53,
          8
        ],
        "innerPair": [
          9,
          52
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          52,
          9
        ],
        "innerPair": [
          10,
          51
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          51,
          10
        ],
        "innerPair": [
          11,
          50
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          50,
          11
        ],
        "innerPair": [
          12,
          49
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          49,
          12
        ],
        "innerPair": [
          13,
          48
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          48,
          13
        ],
        "innerPair": [
          14,
          47
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          47,
          14
        ],
        "innerPair": [
          15,
          46
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          46,
          15
        ],
        "innerPair": [
          16,
          45
        ]
      }
    ]
  },
  {
    "name": "60pp-quarter-fold-2",
    "pages": 60,
    "sheetCount": 15,
    "workStyle": "sheetwise",
    "nesting": "outside-in",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149200,
      "height": 210900
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          60,
          1
        ],
        "innerPair": [
          2,
          59
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          59,
          2
        ],
        "innerPair": [
          3,
          58
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          58,
          3
        ],
        "innerPair": [
          4,
          57
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          57,
          4
        ],
        "innerPair": [
          5,
          56
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          56,
          5
        ],
        "innerPair": [
          6,
          55
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          55,
          6
        ],
        "innerPair": [
          7,
          54
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          54,
          7
        ],
        "innerPair": [
          8,
          53
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          53,
          8
        ],
        "innerPair": [
          9,
          52
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          52,
          9
        ],
        "innerPair": [
          10,
          51
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          51,
          10
        ],
        "innerPair": [
          11,
          50
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          50,
          11
        ],
        "innerPair": [
          12,
          49
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          49,
          12
        ],
        "innerPair": [
          13,
          48
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          48,
          13
        ],
        "innerPair": [
          14,
          47
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          47,
          14
        ],
        "innerPair": [
          15,
          46
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          46,
          15
        ],
        "innerPair": [
          16,
          45
        ]
      }
    ]
  },
  {
    "name": "60pp-half-fold-3",
    "pages": 60,
    "sheetCount": 15,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149200,
      "height": 210900
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          60,
          1
        ],
        "innerPair": [
          2,
          59
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          59,
          2
        ],
        "innerPair": [
          3,
          58
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          58,
          3
        ],
        "innerPair": [
          4,
          57
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          57,
          4
        ],
        "innerPair": [
          5,
          56
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          56,
          5
        ],
        "innerPair": [
          6,
          55
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          55,
          6
        ],
        "innerPair": [
          7,
          54
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          54,
          7
        ],
        "innerPair": [
          8,
          53
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          53,
          8
        ],
        "innerPair": [
          9,
          52
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          52,
          9
        ],
        "innerPair": [
          10,
          51
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          51,
          10
        ],
        "innerPair": [
          11,
          50
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          50,
          11
        ],
        "innerPair": [
          12,
          49
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          49,
          12
        ],
        "innerPair": [
          13,
          48
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          48,
          13
        ],
        "innerPair": [
          14,
          47
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          47,
          14
        ],
        "innerPair": [
          15,
          46
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          46,
          15
        ],
        "innerPair": [
          16,
          45
        ]
      }
    ]
  },
  {
    "name": "64pp-quarter-fold-1",
    "pages": 64,
    "sheetCount": 16,
    "workStyle": "work-and-tumble",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149280,
      "height": 210960
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          64,
          1
        ],
        "innerPair": [
          2,
          63
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          63,
          2
        ],
        "innerPair": [
          3,
          62
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          62,
          3
        ],
        "innerPair": [
          4,
          61
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          61,
          4
        ],
        "innerPair": [
          5,
          60
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          60,
          5
        ],
        "innerPair": [
          6,
          59
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          59,
          6
        ],
        "innerPair": [
          7,
          58
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          58,
          7
        ],
        "innerPair": [
          8,
          57
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          57,
          8
        ],
        "innerPair": [
          9,
          56
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          56,
          9
        ],
        "innerPair": [
          10,
          55
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          55,
          10
        ],
        "innerPair": [
          11,
          54
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          54,
          11
        ],
        "innerPair": [
          12,
          53
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          53,
          12
        ],
        "innerPair": [
          13,
          52
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          52,
          13
        ],
        "innerPair": [
          14,
          51
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          51,
          14
        ],
        "innerPair": [
          15,
          50
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          50,
          15
        ],
        "innerPair": [
          16,
          49
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          49,
          16
        ],
        "innerPair": [
          17,
          48
        ]
      }
    ]
  },
  {
    "name": "64pp-nested-2",
    "pages": 64,
    "sheetCount": 16,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149280,
      "height": 210960
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          64,
          1
        ],
        "innerPair": [
          2,
          63
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          63,
          2
        ],
        "innerPair": [
          3,
          62
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          62,
          3
        ],
        "innerPair": [
          4,
          61
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          61,
          4
        ],
        "innerPair": [
          5,
          60
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          60,
          5
        ],
        "innerPair": [
          6,
          59
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          59,
          6
        ],
        "innerPair": [
          7,
          58
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          58,
          7
        ],
        "innerPair": [
          8,
          57
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          57,
          8
        ],
        "innerPair": [
          9,
          56
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          56,
          9
        ],
        "innerPair": [
          10,
          55
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          55,
          10
        ],
        "innerPair": [
          11,
          54
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          54,
          11
        ],
        "innerPair": [
          12,
          53
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          53,
          12
        ],
        "innerPair": [
          13,
          52
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          52,
          13
        ],
        "innerPair": [
          14,
          51
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          51,
          14
        ],
        "innerPair": [
          15,
          50
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          50,
          15
        ],
        "innerPair": [
          16,
          49
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          49,
          16
        ],
        "innerPair": [
          17,
          48
        ]
      }
    ]
  },
  {
    "name": "64pp-half-fold-3",
    "pages": 64,
    "sheetCount": 16,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149280,
      "height": 210960
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          64,
          1
        ],
        "innerPair": [
          2,
          63
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          63,
          2
        ],
        "innerPair": [
          3,
          62
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          62,
          3
        ],
        "innerPair": [
          4,
          61
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          61,
          4
        ],
        "innerPair": [
          5,
          60
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          60,
          5
        ],
        "innerPair": [
          6,
          59
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          59,
          6
        ],
        "innerPair": [
          7,
          58
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          58,
          7
        ],
        "innerPair": [
          8,
          57
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          57,
          8
        ],
        "innerPair": [
          9,
          56
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          56,
          9
        ],
        "innerPair": [
          10,
          55
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          55,
          10
        ],
        "innerPair": [
          11,
          54
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          54,
          11
        ],
        "innerPair": [
          12,
          53
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          53,
          12
        ],
        "innerPair": [
          13,
          52
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          52,
          13
        ],
        "innerPair": [
          14,
          51
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          51,
          14
        ],
        "innerPair": [
          15,
          50
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          50,
          15
        ],
        "innerPair": [
          16,
          49
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          49,
          16
        ],
        "innerPair": [
          17,
          48
        ]
      }
    ]
  },
  {
    "name": "68pp-half-fold-1",
    "pages": 68,
    "sheetCount": 17,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149360,
      "height": 211020
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          68,
          1
        ],
        "innerPair": [
          2,
          67
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          67,
          2
        ],
        "innerPair": [
          3,
          66
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          66,
          3
        ],
        "innerPair": [
          4,
          65
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          65,
          4
        ],
        "innerPair": [
          5,
          64
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          64,
          5
        ],
        "innerPair": [
          6,
          63
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          63,
          6
        ],
        "innerPair": [
          7,
          62
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          62,
          7
        ],
        "innerPair": [
          8,
          61
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          61,
          8
        ],
        "innerPair": [
          9,
          60
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          60,
          9
        ],
        "innerPair": [
          10,
          59
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          59,
          10
        ],
        "innerPair": [
          11,
          58
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          58,
          11
        ],
        "innerPair": [
          12,
          57
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          57,
          12
        ],
        "innerPair": [
          13,
          56
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          56,
          13
        ],
        "innerPair": [
          14,
          55
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          55,
          14
        ],
        "innerPair": [
          15,
          54
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          54,
          15
        ],
        "innerPair": [
          16,
          53
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          53,
          16
        ],
        "innerPair": [
          17,
          52
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          52,
          17
        ],
        "innerPair": [
          18,
          51
        ]
      }
    ]
  },
  {
    "name": "68pp-quarter-fold-2",
    "pages": 68,
    "sheetCount": 17,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149360,
      "height": 211020
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          68,
          1
        ],
        "innerPair": [
          2,
          67
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          67,
          2
        ],
        "innerPair": [
          3,
          66
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          66,
          3
        ],
        "innerPair": [
          4,
          65
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          65,
          4
        ],
        "innerPair": [
          5,
          64
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          64,
          5
        ],
        "innerPair": [
          6,
          63
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          63,
          6
        ],
        "innerPair": [
          7,
          62
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          62,
          7
        ],
        "innerPair": [
          8,
          61
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          61,
          8
        ],
        "innerPair": [
          9,
          60
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          60,
          9
        ],
        "innerPair": [
          10,
          59
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          59,
          10
        ],
        "innerPair": [
          11,
          58
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          58,
          11
        ],
        "innerPair": [
          12,
          57
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          57,
          12
        ],
        "innerPair": [
          13,
          56
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          56,
          13
        ],
        "innerPair": [
          14,
          55
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          55,
          14
        ],
        "innerPair": [
          15,
          54
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          54,
          15
        ],
        "innerPair": [
          16,
          53
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          53,
          16
        ],
        "innerPair": [
          17,
          52
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          52,
          17
        ],
        "innerPair": [
          18,
          51
        ]
      }
    ]
  },
  {
    "name": "68pp-nested-3",
    "pages": 68,
    "sheetCount": 17,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149360,
      "height": 211020
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          68,
          1
        ],
        "innerPair": [
          2,
          67
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          67,
          2
        ],
        "innerPair": [
          3,
          66
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          66,
          3
        ],
        "innerPair": [
          4,
          65
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          65,
          4
        ],
        "innerPair": [
          5,
          64
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          64,
          5
        ],
        "innerPair": [
          6,
          63
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          63,
          6
        ],
        "innerPair": [
          7,
          62
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          62,
          7
        ],
        "innerPair": [
          8,
          61
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          61,
          8
        ],
        "innerPair": [
          9,
          60
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          60,
          9
        ],
        "innerPair": [
          10,
          59
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          59,
          10
        ],
        "innerPair": [
          11,
          58
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          58,
          11
        ],
        "innerPair": [
          12,
          57
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          57,
          12
        ],
        "innerPair": [
          13,
          56
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          56,
          13
        ],
        "innerPair": [
          14,
          55
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          55,
          14
        ],
        "innerPair": [
          15,
          54
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          54,
          15
        ],
        "innerPair": [
          16,
          53
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          53,
          16
        ],
        "innerPair": [
          17,
          52
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          52,
          17
        ],
        "innerPair": [
          18,
          51
        ]
      }
    ]
  },
  {
    "name": "72pp-nested-1",
    "pages": 72,
    "sheetCount": 18,
    "workStyle": "sheetwise",
    "nesting": "outside-in",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149440,
      "height": 211080
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          72,
          1
        ],
        "innerPair": [
          2,
          71
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          71,
          2
        ],
        "innerPair": [
          3,
          70
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          70,
          3
        ],
        "innerPair": [
          4,
          69
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          69,
          4
        ],
        "innerPair": [
          5,
          68
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          68,
          5
        ],
        "innerPair": [
          6,
          67
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          67,
          6
        ],
        "innerPair": [
          7,
          66
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          66,
          7
        ],
        "innerPair": [
          8,
          65
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          65,
          8
        ],
        "innerPair": [
          9,
          64
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          64,
          9
        ],
        "innerPair": [
          10,
          63
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          63,
          10
        ],
        "innerPair": [
          11,
          62
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          62,
          11
        ],
        "innerPair": [
          12,
          61
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          61,
          12
        ],
        "innerPair": [
          13,
          60
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          60,
          13
        ],
        "innerPair": [
          14,
          59
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          59,
          14
        ],
        "innerPair": [
          15,
          58
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          58,
          15
        ],
        "innerPair": [
          16,
          57
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          57,
          16
        ],
        "innerPair": [
          17,
          56
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          56,
          17
        ],
        "innerPair": [
          18,
          55
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          55,
          18
        ],
        "innerPair": [
          19,
          54
        ]
      }
    ]
  },
  {
    "name": "72pp-nested-2",
    "pages": 72,
    "sheetCount": 18,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149440,
      "height": 211080
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          72,
          1
        ],
        "innerPair": [
          2,
          71
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          71,
          2
        ],
        "innerPair": [
          3,
          70
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          70,
          3
        ],
        "innerPair": [
          4,
          69
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          69,
          4
        ],
        "innerPair": [
          5,
          68
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          68,
          5
        ],
        "innerPair": [
          6,
          67
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          67,
          6
        ],
        "innerPair": [
          7,
          66
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          66,
          7
        ],
        "innerPair": [
          8,
          65
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          65,
          8
        ],
        "innerPair": [
          9,
          64
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          64,
          9
        ],
        "innerPair": [
          10,
          63
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          63,
          10
        ],
        "innerPair": [
          11,
          62
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          62,
          11
        ],
        "innerPair": [
          12,
          61
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          61,
          12
        ],
        "innerPair": [
          13,
          60
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          60,
          13
        ],
        "innerPair": [
          14,
          59
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          59,
          14
        ],
        "innerPair": [
          15,
          58
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          58,
          15
        ],
        "innerPair": [
          16,
          57
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          57,
          16
        ],
        "innerPair": [
          17,
          56
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          56,
          17
        ],
        "innerPair": [
          18,
          55
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          55,
          18
        ],
        "innerPair": [
          19,
          54
        ]
      }
    ]
  },
  {
    "name": "72pp-nested-3",
    "pages": 72,
    "sheetCount": 18,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149440,
      "height": 211080
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          72,
          1
        ],
        "innerPair": [
          2,
          71
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          71,
          2
        ],
        "innerPair": [
          3,
          70
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          70,
          3
        ],
        "innerPair": [
          4,
          69
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          69,
          4
        ],
        "innerPair": [
          5,
          68
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          68,
          5
        ],
        "innerPair": [
          6,
          67
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          67,
          6
        ],
        "innerPair": [
          7,
          66
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          66,
          7
        ],
        "innerPair": [
          8,
          65
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          65,
          8
        ],
        "innerPair": [
          9,
          64
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          64,
          9
        ],
        "innerPair": [
          10,
          63
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          63,
          10
        ],
        "innerPair": [
          11,
          62
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          62,
          11
        ],
        "innerPair": [
          12,
          61
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          61,
          12
        ],
        "innerPair": [
          13,
          60
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          60,
          13
        ],
        "innerPair": [
          14,
          59
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          59,
          14
        ],
        "innerPair": [
          15,
          58
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          58,
          15
        ],
        "innerPair": [
          16,
          57
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          57,
          16
        ],
        "innerPair": [
          17,
          56
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          56,
          17
        ],
        "innerPair": [
          18,
          55
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          55,
          18
        ],
        "innerPair": [
          19,
          54
        ]
      }
    ]
  },
  {
    "name": "76pp-half-fold-1",
    "pages": 76,
    "sheetCount": 19,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149520,
      "height": 211140
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          76,
          1
        ],
        "innerPair": [
          2,
          75
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          75,
          2
        ],
        "innerPair": [
          3,
          74
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          74,
          3
        ],
        "innerPair": [
          4,
          73
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          73,
          4
        ],
        "innerPair": [
          5,
          72
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          72,
          5
        ],
        "innerPair": [
          6,
          71
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          71,
          6
        ],
        "innerPair": [
          7,
          70
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          70,
          7
        ],
        "innerPair": [
          8,
          69
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          69,
          8
        ],
        "innerPair": [
          9,
          68
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          68,
          9
        ],
        "innerPair": [
          10,
          67
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          67,
          10
        ],
        "innerPair": [
          11,
          66
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          66,
          11
        ],
        "innerPair": [
          12,
          65
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          65,
          12
        ],
        "innerPair": [
          13,
          64
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          64,
          13
        ],
        "innerPair": [
          14,
          63
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          63,
          14
        ],
        "innerPair": [
          15,
          62
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          62,
          15
        ],
        "innerPair": [
          16,
          61
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          61,
          16
        ],
        "innerPair": [
          17,
          60
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          60,
          17
        ],
        "innerPair": [
          18,
          59
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          59,
          18
        ],
        "innerPair": [
          19,
          58
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          58,
          19
        ],
        "innerPair": [
          20,
          57
        ]
      }
    ]
  },
  {
    "name": "76pp-half-fold-2",
    "pages": 76,
    "sheetCount": 19,
    "workStyle": "work-and-turn",
    "nesting": "outside-in",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149520,
      "height": 211140
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          76,
          1
        ],
        "innerPair": [
          2,
          75
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          75,
          2
        ],
        "innerPair": [
          3,
          74
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          74,
          3
        ],
        "innerPair": [
          4,
          73
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          73,
          4
        ],
        "innerPair": [
          5,
          72
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          72,
          5
        ],
        "innerPair": [
          6,
          71
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          71,
          6
        ],
        "innerPair": [
          7,
          70
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          70,
          7
        ],
        "innerPair": [
          8,
          69
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          69,
          8
        ],
        "innerPair": [
          9,
          68
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          68,
          9
        ],
        "innerPair": [
          10,
          67
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          67,
          10
        ],
        "innerPair": [
          11,
          66
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          66,
          11
        ],
        "innerPair": [
          12,
          65
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          65,
          12
        ],
        "innerPair": [
          13,
          64
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          64,
          13
        ],
        "innerPair": [
          14,
          63
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          63,
          14
        ],
        "innerPair": [
          15,
          62
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          62,
          15
        ],
        "innerPair": [
          16,
          61
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          61,
          16
        ],
        "innerPair": [
          17,
          60
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          60,
          17
        ],
        "innerPair": [
          18,
          59
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          59,
          18
        ],
        "innerPair": [
          19,
          58
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          58,
          19
        ],
        "innerPair": [
          20,
          57
        ]
      }
    ]
  },
  {
    "name": "76pp-quarter-fold-3",
    "pages": 76,
    "sheetCount": 19,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149520,
      "height": 211140
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          76,
          1
        ],
        "innerPair": [
          2,
          75
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          75,
          2
        ],
        "innerPair": [
          3,
          74
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          74,
          3
        ],
        "innerPair": [
          4,
          73
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          73,
          4
        ],
        "innerPair": [
          5,
          72
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          72,
          5
        ],
        "innerPair": [
          6,
          71
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          71,
          6
        ],
        "innerPair": [
          7,
          70
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          70,
          7
        ],
        "innerPair": [
          8,
          69
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          69,
          8
        ],
        "innerPair": [
          9,
          68
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          68,
          9
        ],
        "innerPair": [
          10,
          67
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          67,
          10
        ],
        "innerPair": [
          11,
          66
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          66,
          11
        ],
        "innerPair": [
          12,
          65
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          65,
          12
        ],
        "innerPair": [
          13,
          64
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          64,
          13
        ],
        "innerPair": [
          14,
          63
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          63,
          14
        ],
        "innerPair": [
          15,
          62
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          62,
          15
        ],
        "innerPair": [
          16,
          61
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          61,
          16
        ],
        "innerPair": [
          17,
          60
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          60,
          17
        ],
        "innerPair": [
          18,
          59
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          59,
          18
        ],
        "innerPair": [
          19,
          58
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          58,
          19
        ],
        "innerPair": [
          20,
          57
        ]
      }
    ]
  },
  {
    "name": "80pp-half-fold-1",
    "pages": 80,
    "sheetCount": 20,
    "workStyle": "work-and-turn",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149600,
      "height": 211200
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          80,
          1
        ],
        "innerPair": [
          2,
          79
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          79,
          2
        ],
        "innerPair": [
          3,
          78
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          78,
          3
        ],
        "innerPair": [
          4,
          77
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          77,
          4
        ],
        "innerPair": [
          5,
          76
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          76,
          5
        ],
        "innerPair": [
          6,
          75
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          75,
          6
        ],
        "innerPair": [
          7,
          74
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          74,
          7
        ],
        "innerPair": [
          8,
          73
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          73,
          8
        ],
        "innerPair": [
          9,
          72
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          72,
          9
        ],
        "innerPair": [
          10,
          71
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          71,
          10
        ],
        "innerPair": [
          11,
          70
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          70,
          11
        ],
        "innerPair": [
          12,
          69
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          69,
          12
        ],
        "innerPair": [
          13,
          68
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          68,
          13
        ],
        "innerPair": [
          14,
          67
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          67,
          14
        ],
        "innerPair": [
          15,
          66
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          66,
          15
        ],
        "innerPair": [
          16,
          65
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          65,
          16
        ],
        "innerPair": [
          17,
          64
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          64,
          17
        ],
        "innerPair": [
          18,
          63
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          63,
          18
        ],
        "innerPair": [
          19,
          62
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          62,
          19
        ],
        "innerPair": [
          20,
          61
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          61,
          20
        ],
        "innerPair": [
          21,
          60
        ]
      }
    ]
  },
  {
    "name": "80pp-quarter-fold-2",
    "pages": 80,
    "sheetCount": 20,
    "workStyle": "sheetwise",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149600,
      "height": 211200
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          80,
          1
        ],
        "innerPair": [
          2,
          79
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          79,
          2
        ],
        "innerPair": [
          3,
          78
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          78,
          3
        ],
        "innerPair": [
          4,
          77
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          77,
          4
        ],
        "innerPair": [
          5,
          76
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          76,
          5
        ],
        "innerPair": [
          6,
          75
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          75,
          6
        ],
        "innerPair": [
          7,
          74
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          74,
          7
        ],
        "innerPair": [
          8,
          73
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          73,
          8
        ],
        "innerPair": [
          9,
          72
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          72,
          9
        ],
        "innerPair": [
          10,
          71
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          71,
          10
        ],
        "innerPair": [
          11,
          70
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          70,
          11
        ],
        "innerPair": [
          12,
          69
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          69,
          12
        ],
        "innerPair": [
          13,
          68
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          68,
          13
        ],
        "innerPair": [
          14,
          67
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          67,
          14
        ],
        "innerPair": [
          15,
          66
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          66,
          15
        ],
        "innerPair": [
          16,
          65
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          65,
          16
        ],
        "innerPair": [
          17,
          64
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          64,
          17
        ],
        "innerPair": [
          18,
          63
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          63,
          18
        ],
        "innerPair": [
          19,
          62
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          62,
          19
        ],
        "innerPair": [
          20,
          61
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          61,
          20
        ],
        "innerPair": [
          21,
          60
        ]
      }
    ]
  },
  {
    "name": "80pp-quarter-fold-3",
    "pages": 80,
    "sheetCount": 20,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149600,
      "height": 211200
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          80,
          1
        ],
        "innerPair": [
          2,
          79
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          79,
          2
        ],
        "innerPair": [
          3,
          78
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          78,
          3
        ],
        "innerPair": [
          4,
          77
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          77,
          4
        ],
        "innerPair": [
          5,
          76
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          76,
          5
        ],
        "innerPair": [
          6,
          75
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          75,
          6
        ],
        "innerPair": [
          7,
          74
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          74,
          7
        ],
        "innerPair": [
          8,
          73
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          73,
          8
        ],
        "innerPair": [
          9,
          72
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          72,
          9
        ],
        "innerPair": [
          10,
          71
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          71,
          10
        ],
        "innerPair": [
          11,
          70
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          70,
          11
        ],
        "innerPair": [
          12,
          69
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          69,
          12
        ],
        "innerPair": [
          13,
          68
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          68,
          13
        ],
        "innerPair": [
          14,
          67
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          67,
          14
        ],
        "innerPair": [
          15,
          66
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          66,
          15
        ],
        "innerPair": [
          16,
          65
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          65,
          16
        ],
        "innerPair": [
          17,
          64
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          64,
          17
        ],
        "innerPair": [
          18,
          63
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          63,
          18
        ],
        "innerPair": [
          19,
          62
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          62,
          19
        ],
        "innerPair": [
          20,
          61
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          61,
          20
        ],
        "innerPair": [
          21,
          60
        ]
      }
    ]
  },
  {
    "name": "84pp-quarter-fold-1",
    "pages": 84,
    "sheetCount": 21,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149680,
      "height": 211260
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          84,
          1
        ],
        "innerPair": [
          2,
          83
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          83,
          2
        ],
        "innerPair": [
          3,
          82
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          82,
          3
        ],
        "innerPair": [
          4,
          81
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          81,
          4
        ],
        "innerPair": [
          5,
          80
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          80,
          5
        ],
        "innerPair": [
          6,
          79
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          79,
          6
        ],
        "innerPair": [
          7,
          78
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          78,
          7
        ],
        "innerPair": [
          8,
          77
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          77,
          8
        ],
        "innerPair": [
          9,
          76
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          76,
          9
        ],
        "innerPair": [
          10,
          75
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          75,
          10
        ],
        "innerPair": [
          11,
          74
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          74,
          11
        ],
        "innerPair": [
          12,
          73
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          73,
          12
        ],
        "innerPair": [
          13,
          72
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          72,
          13
        ],
        "innerPair": [
          14,
          71
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          71,
          14
        ],
        "innerPair": [
          15,
          70
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          70,
          15
        ],
        "innerPair": [
          16,
          69
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          69,
          16
        ],
        "innerPair": [
          17,
          68
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          68,
          17
        ],
        "innerPair": [
          18,
          67
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          67,
          18
        ],
        "innerPair": [
          19,
          66
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          66,
          19
        ],
        "innerPair": [
          20,
          65
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          65,
          20
        ],
        "innerPair": [
          21,
          64
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          64,
          21
        ],
        "innerPair": [
          22,
          63
        ]
      }
    ]
  },
  {
    "name": "84pp-nested-2",
    "pages": 84,
    "sheetCount": 21,
    "workStyle": "work-and-tumble",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149680,
      "height": 211260
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          84,
          1
        ],
        "innerPair": [
          2,
          83
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          83,
          2
        ],
        "innerPair": [
          3,
          82
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          82,
          3
        ],
        "innerPair": [
          4,
          81
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          81,
          4
        ],
        "innerPair": [
          5,
          80
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          80,
          5
        ],
        "innerPair": [
          6,
          79
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          79,
          6
        ],
        "innerPair": [
          7,
          78
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          78,
          7
        ],
        "innerPair": [
          8,
          77
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          77,
          8
        ],
        "innerPair": [
          9,
          76
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          76,
          9
        ],
        "innerPair": [
          10,
          75
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          75,
          10
        ],
        "innerPair": [
          11,
          74
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          74,
          11
        ],
        "innerPair": [
          12,
          73
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          73,
          12
        ],
        "innerPair": [
          13,
          72
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          72,
          13
        ],
        "innerPair": [
          14,
          71
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          71,
          14
        ],
        "innerPair": [
          15,
          70
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          70,
          15
        ],
        "innerPair": [
          16,
          69
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          69,
          16
        ],
        "innerPair": [
          17,
          68
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          68,
          17
        ],
        "innerPair": [
          18,
          67
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          67,
          18
        ],
        "innerPair": [
          19,
          66
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          66,
          19
        ],
        "innerPair": [
          20,
          65
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          65,
          20
        ],
        "innerPair": [
          21,
          64
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          64,
          21
        ],
        "innerPair": [
          22,
          63
        ]
      }
    ]
  },
  {
    "name": "84pp-half-fold-3",
    "pages": 84,
    "sheetCount": 21,
    "workStyle": "work-and-turn",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149680,
      "height": 211260
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          84,
          1
        ],
        "innerPair": [
          2,
          83
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          83,
          2
        ],
        "innerPair": [
          3,
          82
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          82,
          3
        ],
        "innerPair": [
          4,
          81
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          81,
          4
        ],
        "innerPair": [
          5,
          80
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          80,
          5
        ],
        "innerPair": [
          6,
          79
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          79,
          6
        ],
        "innerPair": [
          7,
          78
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          78,
          7
        ],
        "innerPair": [
          8,
          77
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          77,
          8
        ],
        "innerPair": [
          9,
          76
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          76,
          9
        ],
        "innerPair": [
          10,
          75
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          75,
          10
        ],
        "innerPair": [
          11,
          74
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          74,
          11
        ],
        "innerPair": [
          12,
          73
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          73,
          12
        ],
        "innerPair": [
          13,
          72
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          72,
          13
        ],
        "innerPair": [
          14,
          71
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          71,
          14
        ],
        "innerPair": [
          15,
          70
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          70,
          15
        ],
        "innerPair": [
          16,
          69
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          69,
          16
        ],
        "innerPair": [
          17,
          68
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          68,
          17
        ],
        "innerPair": [
          18,
          67
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          67,
          18
        ],
        "innerPair": [
          19,
          66
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          66,
          19
        ],
        "innerPair": [
          20,
          65
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          65,
          20
        ],
        "innerPair": [
          21,
          64
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          64,
          21
        ],
        "innerPair": [
          22,
          63
        ]
      }
    ]
  },
  {
    "name": "88pp-nested-1",
    "pages": 88,
    "sheetCount": 22,
    "workStyle": "work-and-turn",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149760,
      "height": 211320
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          88,
          1
        ],
        "innerPair": [
          2,
          87
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          87,
          2
        ],
        "innerPair": [
          3,
          86
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          86,
          3
        ],
        "innerPair": [
          4,
          85
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          85,
          4
        ],
        "innerPair": [
          5,
          84
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          84,
          5
        ],
        "innerPair": [
          6,
          83
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          83,
          6
        ],
        "innerPair": [
          7,
          82
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          82,
          7
        ],
        "innerPair": [
          8,
          81
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          81,
          8
        ],
        "innerPair": [
          9,
          80
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          80,
          9
        ],
        "innerPair": [
          10,
          79
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          79,
          10
        ],
        "innerPair": [
          11,
          78
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          78,
          11
        ],
        "innerPair": [
          12,
          77
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          77,
          12
        ],
        "innerPair": [
          13,
          76
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          76,
          13
        ],
        "innerPair": [
          14,
          75
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          75,
          14
        ],
        "innerPair": [
          15,
          74
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          74,
          15
        ],
        "innerPair": [
          16,
          73
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          73,
          16
        ],
        "innerPair": [
          17,
          72
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          72,
          17
        ],
        "innerPair": [
          18,
          71
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          71,
          18
        ],
        "innerPair": [
          19,
          70
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          70,
          19
        ],
        "innerPair": [
          20,
          69
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          69,
          20
        ],
        "innerPair": [
          21,
          68
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          68,
          21
        ],
        "innerPair": [
          22,
          67
        ]
      },
      {
        "sheet": "S022",
        "outerPair": [
          67,
          22
        ],
        "innerPair": [
          23,
          66
        ]
      }
    ]
  },
  {
    "name": "88pp-half-fold-2",
    "pages": 88,
    "sheetCount": 22,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149760,
      "height": 211320
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          88,
          1
        ],
        "innerPair": [
          2,
          87
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          87,
          2
        ],
        "innerPair": [
          3,
          86
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          86,
          3
        ],
        "innerPair": [
          4,
          85
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          85,
          4
        ],
        "innerPair": [
          5,
          84
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          84,
          5
        ],
        "innerPair": [
          6,
          83
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          83,
          6
        ],
        "innerPair": [
          7,
          82
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          82,
          7
        ],
        "innerPair": [
          8,
          81
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          81,
          8
        ],
        "innerPair": [
          9,
          80
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          80,
          9
        ],
        "innerPair": [
          10,
          79
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          79,
          10
        ],
        "innerPair": [
          11,
          78
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          78,
          11
        ],
        "innerPair": [
          12,
          77
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          77,
          12
        ],
        "innerPair": [
          13,
          76
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          76,
          13
        ],
        "innerPair": [
          14,
          75
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          75,
          14
        ],
        "innerPair": [
          15,
          74
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          74,
          15
        ],
        "innerPair": [
          16,
          73
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          73,
          16
        ],
        "innerPair": [
          17,
          72
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          72,
          17
        ],
        "innerPair": [
          18,
          71
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          71,
          18
        ],
        "innerPair": [
          19,
          70
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          70,
          19
        ],
        "innerPair": [
          20,
          69
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          69,
          20
        ],
        "innerPair": [
          21,
          68
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          68,
          21
        ],
        "innerPair": [
          22,
          67
        ]
      },
      {
        "sheet": "S022",
        "outerPair": [
          67,
          22
        ],
        "innerPair": [
          23,
          66
        ]
      }
    ]
  },
  {
    "name": "88pp-half-fold-3",
    "pages": 88,
    "sheetCount": 22,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149760,
      "height": 211320
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          88,
          1
        ],
        "innerPair": [
          2,
          87
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          87,
          2
        ],
        "innerPair": [
          3,
          86
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          86,
          3
        ],
        "innerPair": [
          4,
          85
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          85,
          4
        ],
        "innerPair": [
          5,
          84
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          84,
          5
        ],
        "innerPair": [
          6,
          83
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          83,
          6
        ],
        "innerPair": [
          7,
          82
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          82,
          7
        ],
        "innerPair": [
          8,
          81
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          81,
          8
        ],
        "innerPair": [
          9,
          80
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          80,
          9
        ],
        "innerPair": [
          10,
          79
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          79,
          10
        ],
        "innerPair": [
          11,
          78
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          78,
          11
        ],
        "innerPair": [
          12,
          77
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          77,
          12
        ],
        "innerPair": [
          13,
          76
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          76,
          13
        ],
        "innerPair": [
          14,
          75
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          75,
          14
        ],
        "innerPair": [
          15,
          74
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          74,
          15
        ],
        "innerPair": [
          16,
          73
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          73,
          16
        ],
        "innerPair": [
          17,
          72
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          72,
          17
        ],
        "innerPair": [
          18,
          71
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          71,
          18
        ],
        "innerPair": [
          19,
          70
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          70,
          19
        ],
        "innerPair": [
          20,
          69
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          69,
          20
        ],
        "innerPair": [
          21,
          68
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          68,
          21
        ],
        "innerPair": [
          22,
          67
        ]
      },
      {
        "sheet": "S022",
        "outerPair": [
          67,
          22
        ],
        "innerPair": [
          23,
          66
        ]
      }
    ]
  },
  {
    "name": "92pp-half-fold-1",
    "pages": 92,
    "sheetCount": 23,
    "workStyle": "work-and-tumble",
    "nesting": "outside-in",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149840,
      "height": 211380
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          92,
          1
        ],
        "innerPair": [
          2,
          91
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          91,
          2
        ],
        "innerPair": [
          3,
          90
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          90,
          3
        ],
        "innerPair": [
          4,
          89
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          89,
          4
        ],
        "innerPair": [
          5,
          88
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          88,
          5
        ],
        "innerPair": [
          6,
          87
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          87,
          6
        ],
        "innerPair": [
          7,
          86
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          86,
          7
        ],
        "innerPair": [
          8,
          85
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          85,
          8
        ],
        "innerPair": [
          9,
          84
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          84,
          9
        ],
        "innerPair": [
          10,
          83
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          83,
          10
        ],
        "innerPair": [
          11,
          82
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          82,
          11
        ],
        "innerPair": [
          12,
          81
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          81,
          12
        ],
        "innerPair": [
          13,
          80
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          80,
          13
        ],
        "innerPair": [
          14,
          79
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          79,
          14
        ],
        "innerPair": [
          15,
          78
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          78,
          15
        ],
        "innerPair": [
          16,
          77
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          77,
          16
        ],
        "innerPair": [
          17,
          76
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          76,
          17
        ],
        "innerPair": [
          18,
          75
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          75,
          18
        ],
        "innerPair": [
          19,
          74
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          74,
          19
        ],
        "innerPair": [
          20,
          73
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          73,
          20
        ],
        "innerPair": [
          21,
          72
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          72,
          21
        ],
        "innerPair": [
          22,
          71
        ]
      },
      {
        "sheet": "S022",
        "outerPair": [
          71,
          22
        ],
        "innerPair": [
          23,
          70
        ]
      },
      {
        "sheet": "S023",
        "outerPair": [
          70,
          23
        ],
        "innerPair": [
          24,
          69
        ]
      }
    ]
  },
  {
    "name": "92pp-quarter-fold-2",
    "pages": 92,
    "sheetCount": 23,
    "workStyle": "work-and-tumble",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149840,
      "height": 211380
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          92,
          1
        ],
        "innerPair": [
          2,
          91
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          91,
          2
        ],
        "innerPair": [
          3,
          90
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          90,
          3
        ],
        "innerPair": [
          4,
          89
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          89,
          4
        ],
        "innerPair": [
          5,
          88
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          88,
          5
        ],
        "innerPair": [
          6,
          87
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          87,
          6
        ],
        "innerPair": [
          7,
          86
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          86,
          7
        ],
        "innerPair": [
          8,
          85
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          85,
          8
        ],
        "innerPair": [
          9,
          84
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          84,
          9
        ],
        "innerPair": [
          10,
          83
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          83,
          10
        ],
        "innerPair": [
          11,
          82
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          82,
          11
        ],
        "innerPair": [
          12,
          81
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          81,
          12
        ],
        "innerPair": [
          13,
          80
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          80,
          13
        ],
        "innerPair": [
          14,
          79
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          79,
          14
        ],
        "innerPair": [
          15,
          78
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          78,
          15
        ],
        "innerPair": [
          16,
          77
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          77,
          16
        ],
        "innerPair": [
          17,
          76
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          76,
          17
        ],
        "innerPair": [
          18,
          75
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          75,
          18
        ],
        "innerPair": [
          19,
          74
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          74,
          19
        ],
        "innerPair": [
          20,
          73
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          73,
          20
        ],
        "innerPair": [
          21,
          72
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          72,
          21
        ],
        "innerPair": [
          22,
          71
        ]
      },
      {
        "sheet": "S022",
        "outerPair": [
          71,
          22
        ],
        "innerPair": [
          23,
          70
        ]
      },
      {
        "sheet": "S023",
        "outerPair": [
          70,
          23
        ],
        "innerPair": [
          24,
          69
        ]
      }
    ]
  },
  {
    "name": "92pp-nested-3",
    "pages": 92,
    "sheetCount": 23,
    "workStyle": "work-and-tumble",
    "nesting": "foot-to-foot",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149840,
      "height": 211380
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          92,
          1
        ],
        "innerPair": [
          2,
          91
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          91,
          2
        ],
        "innerPair": [
          3,
          90
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          90,
          3
        ],
        "innerPair": [
          4,
          89
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          89,
          4
        ],
        "innerPair": [
          5,
          88
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          88,
          5
        ],
        "innerPair": [
          6,
          87
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          87,
          6
        ],
        "innerPair": [
          7,
          86
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          86,
          7
        ],
        "innerPair": [
          8,
          85
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          85,
          8
        ],
        "innerPair": [
          9,
          84
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          84,
          9
        ],
        "innerPair": [
          10,
          83
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          83,
          10
        ],
        "innerPair": [
          11,
          82
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          82,
          11
        ],
        "innerPair": [
          12,
          81
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          81,
          12
        ],
        "innerPair": [
          13,
          80
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          80,
          13
        ],
        "innerPair": [
          14,
          79
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          79,
          14
        ],
        "innerPair": [
          15,
          78
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          78,
          15
        ],
        "innerPair": [
          16,
          77
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          77,
          16
        ],
        "innerPair": [
          17,
          76
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          76,
          17
        ],
        "innerPair": [
          18,
          75
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          75,
          18
        ],
        "innerPair": [
          19,
          74
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          74,
          19
        ],
        "innerPair": [
          20,
          73
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          73,
          20
        ],
        "innerPair": [
          21,
          72
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          72,
          21
        ],
        "innerPair": [
          22,
          71
        ]
      },
      {
        "sheet": "S022",
        "outerPair": [
          71,
          22
        ],
        "innerPair": [
          23,
          70
        ]
      },
      {
        "sheet": "S023",
        "outerPair": [
          70,
          23
        ],
        "innerPair": [
          24,
          69
        ]
      }
    ]
  },
  {
    "name": "96pp-nested-1",
    "pages": 96,
    "sheetCount": 24,
    "workStyle": "work-and-tumble",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149920,
      "height": 211440
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          96,
          1
        ],
        "innerPair": [
          2,
          95
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          95,
          2
        ],
        "innerPair": [
          3,
          94
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          94,
          3
        ],
        "innerPair": [
          4,
          93
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          93,
          4
        ],
        "innerPair": [
          5,
          92
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          92,
          5
        ],
        "innerPair": [
          6,
          91
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          91,
          6
        ],
        "innerPair": [
          7,
          90
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          90,
          7
        ],
        "innerPair": [
          8,
          89
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          89,
          8
        ],
        "innerPair": [
          9,
          88
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          88,
          9
        ],
        "innerPair": [
          10,
          87
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          87,
          10
        ],
        "innerPair": [
          11,
          86
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          86,
          11
        ],
        "innerPair": [
          12,
          85
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          85,
          12
        ],
        "innerPair": [
          13,
          84
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          84,
          13
        ],
        "innerPair": [
          14,
          83
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          83,
          14
        ],
        "innerPair": [
          15,
          82
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          82,
          15
        ],
        "innerPair": [
          16,
          81
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          81,
          16
        ],
        "innerPair": [
          17,
          80
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          80,
          17
        ],
        "innerPair": [
          18,
          79
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          79,
          18
        ],
        "innerPair": [
          19,
          78
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          78,
          19
        ],
        "innerPair": [
          20,
          77
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          77,
          20
        ],
        "innerPair": [
          21,
          76
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          76,
          21
        ],
        "innerPair": [
          22,
          75
        ]
      },
      {
        "sheet": "S022",
        "outerPair": [
          75,
          22
        ],
        "innerPair": [
          23,
          74
        ]
      },
      {
        "sheet": "S023",
        "outerPair": [
          74,
          23
        ],
        "innerPair": [
          24,
          73
        ]
      },
      {
        "sheet": "S024",
        "outerPair": [
          73,
          24
        ],
        "innerPair": [
          25,
          72
        ]
      }
    ]
  },
  {
    "name": "96pp-quarter-fold-2",
    "pages": 96,
    "sheetCount": 24,
    "workStyle": "work-and-turn",
    "nesting": "outside-in",
    "allowBlanks": true,
    "trimMicrons": {
      "width": 149920,
      "height": 211440
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          96,
          1
        ],
        "innerPair": [
          2,
          95
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          95,
          2
        ],
        "innerPair": [
          3,
          94
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          94,
          3
        ],
        "innerPair": [
          4,
          93
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          93,
          4
        ],
        "innerPair": [
          5,
          92
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          92,
          5
        ],
        "innerPair": [
          6,
          91
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          91,
          6
        ],
        "innerPair": [
          7,
          90
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          90,
          7
        ],
        "innerPair": [
          8,
          89
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          89,
          8
        ],
        "innerPair": [
          9,
          88
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          88,
          9
        ],
        "innerPair": [
          10,
          87
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          87,
          10
        ],
        "innerPair": [
          11,
          86
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          86,
          11
        ],
        "innerPair": [
          12,
          85
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          85,
          12
        ],
        "innerPair": [
          13,
          84
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          84,
          13
        ],
        "innerPair": [
          14,
          83
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          83,
          14
        ],
        "innerPair": [
          15,
          82
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          82,
          15
        ],
        "innerPair": [
          16,
          81
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          81,
          16
        ],
        "innerPair": [
          17,
          80
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          80,
          17
        ],
        "innerPair": [
          18,
          79
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          79,
          18
        ],
        "innerPair": [
          19,
          78
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          78,
          19
        ],
        "innerPair": [
          20,
          77
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          77,
          20
        ],
        "innerPair": [
          21,
          76
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          76,
          21
        ],
        "innerPair": [
          22,
          75
        ]
      },
      {
        "sheet": "S022",
        "outerPair": [
          75,
          22
        ],
        "innerPair": [
          23,
          74
        ]
      },
      {
        "sheet": "S023",
        "outerPair": [
          74,
          23
        ],
        "innerPair": [
          24,
          73
        ]
      },
      {
        "sheet": "S024",
        "outerPair": [
          73,
          24
        ],
        "innerPair": [
          25,
          72
        ]
      }
    ]
  },
  {
    "name": "96pp-half-fold-3",
    "pages": 96,
    "sheetCount": 24,
    "workStyle": "work-and-tumble",
    "nesting": "head-to-head",
    "allowBlanks": false,
    "trimMicrons": {
      "width": 149920,
      "height": 211440
    },
    "panels": [
      {
        "sheet": "S001",
        "outerPair": [
          96,
          1
        ],
        "innerPair": [
          2,
          95
        ]
      },
      {
        "sheet": "S002",
        "outerPair": [
          95,
          2
        ],
        "innerPair": [
          3,
          94
        ]
      },
      {
        "sheet": "S003",
        "outerPair": [
          94,
          3
        ],
        "innerPair": [
          4,
          93
        ]
      },
      {
        "sheet": "S004",
        "outerPair": [
          93,
          4
        ],
        "innerPair": [
          5,
          92
        ]
      },
      {
        "sheet": "S005",
        "outerPair": [
          92,
          5
        ],
        "innerPair": [
          6,
          91
        ]
      },
      {
        "sheet": "S006",
        "outerPair": [
          91,
          6
        ],
        "innerPair": [
          7,
          90
        ]
      },
      {
        "sheet": "S007",
        "outerPair": [
          90,
          7
        ],
        "innerPair": [
          8,
          89
        ]
      },
      {
        "sheet": "S008",
        "outerPair": [
          89,
          8
        ],
        "innerPair": [
          9,
          88
        ]
      },
      {
        "sheet": "S009",
        "outerPair": [
          88,
          9
        ],
        "innerPair": [
          10,
          87
        ]
      },
      {
        "sheet": "S010",
        "outerPair": [
          87,
          10
        ],
        "innerPair": [
          11,
          86
        ]
      },
      {
        "sheet": "S011",
        "outerPair": [
          86,
          11
        ],
        "innerPair": [
          12,
          85
        ]
      },
      {
        "sheet": "S012",
        "outerPair": [
          85,
          12
        ],
        "innerPair": [
          13,
          84
        ]
      },
      {
        "sheet": "S013",
        "outerPair": [
          84,
          13
        ],
        "innerPair": [
          14,
          83
        ]
      },
      {
        "sheet": "S014",
        "outerPair": [
          83,
          14
        ],
        "innerPair": [
          15,
          82
        ]
      },
      {
        "sheet": "S015",
        "outerPair": [
          82,
          15
        ],
        "innerPair": [
          16,
          81
        ]
      },
      {
        "sheet": "S016",
        "outerPair": [
          81,
          16
        ],
        "innerPair": [
          17,
          80
        ]
      },
      {
        "sheet": "S017",
        "outerPair": [
          80,
          17
        ],
        "innerPair": [
          18,
          79
        ]
      },
      {
        "sheet": "S018",
        "outerPair": [
          79,
          18
        ],
        "innerPair": [
          19,
          78
        ]
      },
      {
        "sheet": "S019",
        "outerPair": [
          78,
          19
        ],
        "innerPair": [
          20,
          77
        ]
      },
      {
        "sheet": "S020",
        "outerPair": [
          77,
          20
        ],
        "innerPair": [
          21,
          76
        ]
      },
      {
        "sheet": "S021",
        "outerPair": [
          76,
          21
        ],
        "innerPair": [
          22,
          75
        ]
      },
      {
        "sheet": "S022",
        "outerPair": [
          75,
          22
        ],
        "innerPair": [
          23,
          74
        ]
      },
      {
        "sheet": "S023",
        "outerPair": [
          74,
          23
        ],
        "innerPair": [
          24,
          73
        ]
      },
      {
        "sheet": "S024",
        "outerPair": [
          73,
          24
        ],
        "innerPair": [
          25,
          72
        ]
      }
    ]
  }
];
