/** Generated shop paper reference — used by planning and preflight defaults. */
export type PaperGrade = {
  id: string;
  name: string;
  basisWeightLb: number;
  caliperMicrons: number;
  finish: string;
  color: string;
  grain: "long" | "short";
  sheetSizes: { widthMicrons: number; heightMicrons: number }[];
  opacity: number;
  recommendedPress: string;
  notes: string;
};

export const PAPER_CATALOG: PaperGrade[] = [
  {
    "id": "VP-PAPER-0001",
    "name": "vellum book wove 102# short grain",
    "basisWeightLb": 102,
    "caliperMicrons": 1159,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741523,
        "heightMicrons": 1047742
      },
      {
        "widthMicrons": 641167,
        "heightMicrons": 929408
      }
    ],
    "opacity": 0.888,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0002",
    "name": "vellum book wove 175# long grain",
    "basisWeightLb": 175,
    "caliperMicrons": 1978,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 737514,
        "heightMicrons": 1021808
      },
      {
        "widthMicrons": 650016,
        "heightMicrons": 922517
      }
    ],
    "opacity": 0.928,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0003",
    "name": "vellum book wove 154# short grain",
    "basisWeightLb": 154,
    "caliperMicrons": 1732,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 722425,
        "heightMicrons": 1032185
      },
      {
        "widthMicrons": 639468,
        "heightMicrons": 927695
      }
    ],
    "opacity": 0.891,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0004",
    "name": "vellum book wove 112# long grain",
    "basisWeightLb": 112,
    "caliperMicrons": 1261,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 734180,
        "heightMicrons": 1022565
      },
      {
        "widthMicrons": 647615,
        "heightMicrons": 926883
      }
    ],
    "opacity": 0.916,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0005",
    "name": "vellum book wove 133# short grain",
    "basisWeightLb": 133,
    "caliperMicrons": 1494,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 740495,
        "heightMicrons": 1043295
      },
      {
        "widthMicrons": 645253,
        "heightMicrons": 927007
      }
    ],
    "opacity": 0.969,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0006",
    "name": "vellum book wove 89# short grain",
    "basisWeightLb": 89,
    "caliperMicrons": 1004,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 731327,
        "heightMicrons": 1048248
      },
      {
        "widthMicrons": 654262,
        "heightMicrons": 932579
      }
    ],
    "opacity": 0.924,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0007",
    "name": "vellum book wove 96# long grain",
    "basisWeightLb": 96,
    "caliperMicrons": 1085,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 757748,
        "heightMicrons": 1029067
      },
      {
        "widthMicrons": 641007,
        "heightMicrons": 929033
      }
    ],
    "opacity": 0.915,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0008",
    "name": "vellum book wove 167# long grain",
    "basisWeightLb": 167,
    "caliperMicrons": 1877,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 727118,
        "heightMicrons": 1047298
      },
      {
        "widthMicrons": 648044,
        "heightMicrons": 917173
      }
    ],
    "opacity": 0.933,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0009",
    "name": "vellum book wove 113# short grain",
    "basisWeightLb": 113,
    "caliperMicrons": 1274,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754422,
        "heightMicrons": 1042295
      },
      {
        "widthMicrons": 645165,
        "heightMicrons": 920786
      }
    ],
    "opacity": 0.961,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0010",
    "name": "vellum book wove 102# short grain",
    "basisWeightLb": 102,
    "caliperMicrons": 1143,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 746150,
        "heightMicrons": 1068360
      },
      {
        "widthMicrons": 639540,
        "heightMicrons": 921388
      }
    ],
    "opacity": 0.942,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0011",
    "name": "vellum book wove 70# short grain",
    "basisWeightLb": 70,
    "caliperMicrons": 792,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 759726,
        "heightMicrons": 1040859
      },
      {
        "widthMicrons": 649517,
        "heightMicrons": 921841
      }
    ],
    "opacity": 0.97,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0012",
    "name": "vellum book wove 69# long grain",
    "basisWeightLb": 69,
    "caliperMicrons": 776,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725686,
        "heightMicrons": 1032640
      },
      {
        "widthMicrons": 639877,
        "heightMicrons": 926956
      }
    ],
    "opacity": 0.953,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0013",
    "name": "vellum book wove 159# short grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1786,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 722526,
        "heightMicrons": 1040462
      },
      {
        "widthMicrons": 657442,
        "heightMicrons": 915910
      }
    ],
    "opacity": 0.916,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0014",
    "name": "vellum book wove 144# short grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1618,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757699,
        "heightMicrons": 1052938
      },
      {
        "widthMicrons": 646442,
        "heightMicrons": 929302
      }
    ],
    "opacity": 0.885,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0015",
    "name": "vellum book wove 173# short grain",
    "basisWeightLb": 173,
    "caliperMicrons": 1955,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 728414,
        "heightMicrons": 1041546
      },
      {
        "widthMicrons": 639310,
        "heightMicrons": 929574
      }
    ],
    "opacity": 0.883,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0016",
    "name": "vellum book wove 116# short grain",
    "basisWeightLb": 116,
    "caliperMicrons": 1306,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 748124,
        "heightMicrons": 1029268
      },
      {
        "widthMicrons": 651718,
        "heightMicrons": 916628
      }
    ],
    "opacity": 0.916,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0017",
    "name": "vellum book wove 72# short grain",
    "basisWeightLb": 72,
    "caliperMicrons": 818,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 732342,
        "heightMicrons": 1040124
      },
      {
        "widthMicrons": 639850,
        "heightMicrons": 932368
      }
    ],
    "opacity": 0.911,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0018",
    "name": "vellum book wove 121# short grain",
    "basisWeightLb": 121,
    "caliperMicrons": 1371,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 734150,
        "heightMicrons": 1059060
      },
      {
        "widthMicrons": 644042,
        "heightMicrons": 926004
      }
    ],
    "opacity": 0.926,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0019",
    "name": "vellum book wove 138# long grain",
    "basisWeightLb": 138,
    "caliperMicrons": 1548,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 748789,
        "heightMicrons": 1042711
      },
      {
        "widthMicrons": 656127,
        "heightMicrons": 920550
      }
    ],
    "opacity": 0.94,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0020",
    "name": "vellum book wove 121# short grain",
    "basisWeightLb": 121,
    "caliperMicrons": 1364,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 747613,
        "heightMicrons": 1044775
      },
      {
        "widthMicrons": 640628,
        "heightMicrons": 926233
      }
    ],
    "opacity": 0.892,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0021",
    "name": "vellum book wove 103# short grain",
    "basisWeightLb": 103,
    "caliperMicrons": 1158,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 740452,
        "heightMicrons": 1037398
      },
      {
        "widthMicrons": 639746,
        "heightMicrons": 924155
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0022",
    "name": "vellum book wove 114# short grain",
    "basisWeightLb": 114,
    "caliperMicrons": 1285,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751353,
        "heightMicrons": 1054381
      },
      {
        "widthMicrons": 648848,
        "heightMicrons": 932782
      }
    ],
    "opacity": 0.975,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0023",
    "name": "vellum book wove 127# long grain",
    "basisWeightLb": 127,
    "caliperMicrons": 1436,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 740176,
        "heightMicrons": 1064717
      },
      {
        "widthMicrons": 647921,
        "heightMicrons": 926991
      }
    ],
    "opacity": 0.958,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0024",
    "name": "vellum book wove 165# short grain",
    "basisWeightLb": 165,
    "caliperMicrons": 1852,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 739166,
        "heightMicrons": 1065115
      },
      {
        "widthMicrons": 654692,
        "heightMicrons": 916712
      }
    ],
    "opacity": 0.887,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0025",
    "name": "vellum book wove 63# long grain",
    "basisWeightLb": 63,
    "caliperMicrons": 720,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 753868,
        "heightMicrons": 1023378
      },
      {
        "widthMicrons": 646746,
        "heightMicrons": 930857
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0026",
    "name": "vellum book wove 136# short grain",
    "basisWeightLb": 136,
    "caliperMicrons": 1530,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 748246,
        "heightMicrons": 1067654
      },
      {
        "widthMicrons": 654668,
        "heightMicrons": 927531
      }
    ],
    "opacity": 0.911,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0027",
    "name": "vellum book wove 179# long grain",
    "basisWeightLb": 179,
    "caliperMicrons": 2016,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 756352,
        "heightMicrons": 1052352
      },
      {
        "widthMicrons": 657844,
        "heightMicrons": 929816
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0028",
    "name": "vellum book wove 67# long grain",
    "basisWeightLb": 67,
    "caliperMicrons": 767,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 734665,
        "heightMicrons": 1028033
      },
      {
        "widthMicrons": 654509,
        "heightMicrons": 921885
      }
    ],
    "opacity": 0.954,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0029",
    "name": "vellum book wove 142# long grain",
    "basisWeightLb": 142,
    "caliperMicrons": 1601,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749565,
        "heightMicrons": 1059399
      },
      {
        "widthMicrons": 641300,
        "heightMicrons": 916412
      }
    ],
    "opacity": 0.979,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0030",
    "name": "vellum book wove 118# short grain",
    "basisWeightLb": 118,
    "caliperMicrons": 1324,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 743800,
        "heightMicrons": 1023967
      },
      {
        "widthMicrons": 642283,
        "heightMicrons": 918746
      }
    ],
    "opacity": 0.961,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0031",
    "name": "vellum book wove 140# long grain",
    "basisWeightLb": 140,
    "caliperMicrons": 1576,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 738181,
        "heightMicrons": 1029714
      },
      {
        "widthMicrons": 638505,
        "heightMicrons": 919443
      }
    ],
    "opacity": 0.943,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0032",
    "name": "vellum book wove 112# short grain",
    "basisWeightLb": 112,
    "caliperMicrons": 1256,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 722425,
        "heightMicrons": 1027687
      },
      {
        "widthMicrons": 643746,
        "heightMicrons": 930440
      }
    ],
    "opacity": 0.928,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0033",
    "name": "vellum book wove 91# long grain",
    "basisWeightLb": 91,
    "caliperMicrons": 1029,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 740834,
        "heightMicrons": 1067945
      },
      {
        "widthMicrons": 651109,
        "heightMicrons": 918024
      }
    ],
    "opacity": 0.894,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0034",
    "name": "vellum book wove 143# long grain",
    "basisWeightLb": 143,
    "caliperMicrons": 1614,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 721010,
        "heightMicrons": 1048648
      },
      {
        "widthMicrons": 646039,
        "heightMicrons": 918302
      }
    ],
    "opacity": 0.896,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0035",
    "name": "vellum book wove 154# long grain",
    "basisWeightLb": 154,
    "caliperMicrons": 1740,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 747347,
        "heightMicrons": 1028504
      },
      {
        "widthMicrons": 653625,
        "heightMicrons": 932614
      }
    ],
    "opacity": 0.937,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0036",
    "name": "vellum book wove 165# long grain",
    "basisWeightLb": 165,
    "caliperMicrons": 1851,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 757925,
        "heightMicrons": 1058890
      },
      {
        "widthMicrons": 638755,
        "heightMicrons": 918171
      }
    ],
    "opacity": 0.935,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0037",
    "name": "vellum book wove 128# short grain",
    "basisWeightLb": 128,
    "caliperMicrons": 1449,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 748054,
        "heightMicrons": 1061426
      },
      {
        "widthMicrons": 651548,
        "heightMicrons": 917014
      }
    ],
    "opacity": 0.908,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0038",
    "name": "vellum book wove 61# long grain",
    "basisWeightLb": 61,
    "caliperMicrons": 685,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 731776,
        "heightMicrons": 1052041
      },
      {
        "widthMicrons": 643228,
        "heightMicrons": 933432
      }
    ],
    "opacity": 0.907,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0039",
    "name": "vellum book wove 139# long grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1563,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744589,
        "heightMicrons": 1026551
      },
      {
        "widthMicrons": 657860,
        "heightMicrons": 927247
      }
    ],
    "opacity": 0.968,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0040",
    "name": "vellum book wove 111# short grain",
    "basisWeightLb": 111,
    "caliperMicrons": 1257,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 756898,
        "heightMicrons": 1057037
      },
      {
        "widthMicrons": 641666,
        "heightMicrons": 918046
      }
    ],
    "opacity": 0.89,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0041",
    "name": "vellum book wove 174# long grain",
    "basisWeightLb": 174,
    "caliperMicrons": 1952,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 743140,
        "heightMicrons": 1025361
      },
      {
        "widthMicrons": 655885,
        "heightMicrons": 929901
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0042",
    "name": "vellum book wove 71# long grain",
    "basisWeightLb": 71,
    "caliperMicrons": 800,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 738861,
        "heightMicrons": 1032478
      },
      {
        "widthMicrons": 655797,
        "heightMicrons": 916735
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0043",
    "name": "vellum book wove 133# long grain",
    "basisWeightLb": 133,
    "caliperMicrons": 1500,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 731503,
        "heightMicrons": 1060808
      },
      {
        "widthMicrons": 656335,
        "heightMicrons": 922468
      }
    ],
    "opacity": 0.969,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0044",
    "name": "vellum book wove 179# short grain",
    "basisWeightLb": 179,
    "caliperMicrons": 2020,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 759159,
        "heightMicrons": 1059386
      },
      {
        "widthMicrons": 657483,
        "heightMicrons": 923279
      }
    ],
    "opacity": 0.92,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0045",
    "name": "vellum book wove 100# short grain",
    "basisWeightLb": 100,
    "caliperMicrons": 1122,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 720611,
        "heightMicrons": 1062959
      },
      {
        "widthMicrons": 639400,
        "heightMicrons": 919640
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0046",
    "name": "vellum book wove 107# short grain",
    "basisWeightLb": 107,
    "caliperMicrons": 1203,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751446,
        "heightMicrons": 1046501
      },
      {
        "widthMicrons": 645330,
        "heightMicrons": 925961
      }
    ],
    "opacity": 0.964,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0047",
    "name": "vellum book wove 127# short grain",
    "basisWeightLb": 127,
    "caliperMicrons": 1430,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 753218,
        "heightMicrons": 1025644
      },
      {
        "widthMicrons": 654955,
        "heightMicrons": 924736
      }
    ],
    "opacity": 0.959,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0048",
    "name": "vellum book wove 147# long grain",
    "basisWeightLb": 147,
    "caliperMicrons": 1660,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755381,
        "heightMicrons": 1033381
      },
      {
        "widthMicrons": 653284,
        "heightMicrons": 925346
      }
    ],
    "opacity": 0.889,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0049",
    "name": "vellum book wove 145# short grain",
    "basisWeightLb": 145,
    "caliperMicrons": 1628,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 748272,
        "heightMicrons": 1062301
      },
      {
        "widthMicrons": 642061,
        "heightMicrons": 929939
      }
    ],
    "opacity": 0.937,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0050",
    "name": "vellum book wove 106# long grain",
    "basisWeightLb": 106,
    "caliperMicrons": 1189,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726439,
        "heightMicrons": 1031867
      },
      {
        "widthMicrons": 644773,
        "heightMicrons": 918500
      }
    ],
    "opacity": 0.965,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0051",
    "name": "vellum book wove 138# short grain",
    "basisWeightLb": 138,
    "caliperMicrons": 1563,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754017,
        "heightMicrons": 1028437
      },
      {
        "widthMicrons": 651356,
        "heightMicrons": 932418
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0052",
    "name": "vellum book wove 94# short grain",
    "basisWeightLb": 94,
    "caliperMicrons": 1070,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758004,
        "heightMicrons": 1060071
      },
      {
        "widthMicrons": 638380,
        "heightMicrons": 919635
      }
    ],
    "opacity": 0.97,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0053",
    "name": "vellum book wove 88# long grain",
    "basisWeightLb": 88,
    "caliperMicrons": 998,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755151,
        "heightMicrons": 1063009
      },
      {
        "widthMicrons": 638947,
        "heightMicrons": 922070
      }
    ],
    "opacity": 0.92,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0054",
    "name": "vellum book wove 100# short grain",
    "basisWeightLb": 100,
    "caliperMicrons": 1136,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 728365,
        "heightMicrons": 1024987
      },
      {
        "widthMicrons": 655500,
        "heightMicrons": 917370
      }
    ],
    "opacity": 0.881,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0055",
    "name": "vellum book wove 172# short grain",
    "basisWeightLb": 172,
    "caliperMicrons": 1935,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 733868,
        "heightMicrons": 1028559
      },
      {
        "widthMicrons": 638430,
        "heightMicrons": 933009
      }
    ],
    "opacity": 0.935,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0056",
    "name": "vellum book wove 105# short grain",
    "basisWeightLb": 105,
    "caliperMicrons": 1183,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 746157,
        "heightMicrons": 1027508
      },
      {
        "widthMicrons": 650690,
        "heightMicrons": 926729
      }
    ],
    "opacity": 0.923,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0057",
    "name": "vellum book wove 103# short grain",
    "basisWeightLb": 103,
    "caliperMicrons": 1162,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744657,
        "heightMicrons": 1058721
      },
      {
        "widthMicrons": 652538,
        "heightMicrons": 928183
      }
    ],
    "opacity": 0.889,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0058",
    "name": "vellum book wove 173# short grain",
    "basisWeightLb": 173,
    "caliperMicrons": 1952,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 730568,
        "heightMicrons": 1035233
      },
      {
        "widthMicrons": 653156,
        "heightMicrons": 919239
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0059",
    "name": "vellum book wove 135# short grain",
    "basisWeightLb": 135,
    "caliperMicrons": 1513,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 745698,
        "heightMicrons": 1022694
      },
      {
        "widthMicrons": 643164,
        "heightMicrons": 916875
      }
    ],
    "opacity": 0.965,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0060",
    "name": "vellum book wove 121# short grain",
    "basisWeightLb": 121,
    "caliperMicrons": 1364,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 737699,
        "heightMicrons": 1048834
      },
      {
        "widthMicrons": 655299,
        "heightMicrons": 926501
      }
    ],
    "opacity": 0.898,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0061",
    "name": "vellum book wove 72# short grain",
    "basisWeightLb": 72,
    "caliperMicrons": 810,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 720067,
        "heightMicrons": 1046874
      },
      {
        "widthMicrons": 650926,
        "heightMicrons": 932532
      }
    ],
    "opacity": 0.972,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0062",
    "name": "vellum book wove 75# short grain",
    "basisWeightLb": 75,
    "caliperMicrons": 857,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 727988,
        "heightMicrons": 1063796
      },
      {
        "widthMicrons": 657436,
        "heightMicrons": 927219
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0063",
    "name": "vellum book wove 115# long grain",
    "basisWeightLb": 115,
    "caliperMicrons": 1300,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 727398,
        "heightMicrons": 1069573
      },
      {
        "widthMicrons": 652754,
        "heightMicrons": 921802
      }
    ],
    "opacity": 0.968,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0064",
    "name": "vellum book wove 108# long grain",
    "basisWeightLb": 108,
    "caliperMicrons": 1219,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 747866,
        "heightMicrons": 1050776
      },
      {
        "widthMicrons": 642837,
        "heightMicrons": 917885
      }
    ],
    "opacity": 0.945,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0065",
    "name": "vellum book wove 73# long grain",
    "basisWeightLb": 73,
    "caliperMicrons": 831,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 741763,
        "heightMicrons": 1037312
      },
      {
        "widthMicrons": 656877,
        "heightMicrons": 922919
      }
    ],
    "opacity": 0.902,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0066",
    "name": "vellum book wove 137# short grain",
    "basisWeightLb": 137,
    "caliperMicrons": 1536,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 729698,
        "heightMicrons": 1021014
      },
      {
        "widthMicrons": 648676,
        "heightMicrons": 921107
      }
    ],
    "opacity": 0.957,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0067",
    "name": "vellum book wove 78# long grain",
    "basisWeightLb": 78,
    "caliperMicrons": 885,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744967,
        "heightMicrons": 1030431
      },
      {
        "widthMicrons": 656174,
        "heightMicrons": 917717
      }
    ],
    "opacity": 0.896,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0068",
    "name": "vellum book wove 121# long grain",
    "basisWeightLb": 121,
    "caliperMicrons": 1363,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 750765,
        "heightMicrons": 1055524
      },
      {
        "widthMicrons": 641293,
        "heightMicrons": 922353
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0069",
    "name": "vellum book wove 145# short grain",
    "basisWeightLb": 145,
    "caliperMicrons": 1635,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 756261,
        "heightMicrons": 1030467
      },
      {
        "widthMicrons": 655137,
        "heightMicrons": 925722
      }
    ],
    "opacity": 0.889,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0070",
    "name": "vellum book wove 117# long grain",
    "basisWeightLb": 117,
    "caliperMicrons": 1313,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 732801,
        "heightMicrons": 1032128
      },
      {
        "widthMicrons": 642614,
        "heightMicrons": 927594
      }
    ],
    "opacity": 0.944,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0071",
    "name": "vellum book wove 74# short grain",
    "basisWeightLb": 74,
    "caliperMicrons": 839,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758830,
        "heightMicrons": 1034892
      },
      {
        "widthMicrons": 653375,
        "heightMicrons": 931059
      }
    ],
    "opacity": 0.893,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0072",
    "name": "vellum book wove 166# short grain",
    "basisWeightLb": 166,
    "caliperMicrons": 1870,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 727041,
        "heightMicrons": 1036811
      },
      {
        "widthMicrons": 656734,
        "heightMicrons": 921526
      }
    ],
    "opacity": 0.96,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0073",
    "name": "vellum book wove 169# long grain",
    "basisWeightLb": 169,
    "caliperMicrons": 1907,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 748988,
        "heightMicrons": 1055819
      },
      {
        "widthMicrons": 646112,
        "heightMicrons": 932948
      }
    ],
    "opacity": 0.913,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0074",
    "name": "vellum book wove 95# long grain",
    "basisWeightLb": 95,
    "caliperMicrons": 1074,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 754876,
        "heightMicrons": 1028283
      },
      {
        "widthMicrons": 647570,
        "heightMicrons": 929891
      }
    ],
    "opacity": 0.973,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0075",
    "name": "vellum book wove 137# short grain",
    "basisWeightLb": 137,
    "caliperMicrons": 1546,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 728194,
        "heightMicrons": 1036054
      },
      {
        "widthMicrons": 639338,
        "heightMicrons": 914906
      }
    ],
    "opacity": 0.91,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0076",
    "name": "vellum book wove 144# long grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1616,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 748460,
        "heightMicrons": 1064363
      },
      {
        "widthMicrons": 639928,
        "heightMicrons": 919976
      }
    ],
    "opacity": 0.935,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0077",
    "name": "vellum book wove 64# long grain",
    "basisWeightLb": 64,
    "caliperMicrons": 725,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745176,
        "heightMicrons": 1032950
      },
      {
        "widthMicrons": 643569,
        "heightMicrons": 931605
      }
    ],
    "opacity": 0.888,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0078",
    "name": "vellum book wove 96# short grain",
    "basisWeightLb": 96,
    "caliperMicrons": 1085,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 755986,
        "heightMicrons": 1041687
      },
      {
        "widthMicrons": 656790,
        "heightMicrons": 932664
      }
    ],
    "opacity": 0.908,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0079",
    "name": "vellum book wove 130# long grain",
    "basisWeightLb": 130,
    "caliperMicrons": 1471,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744288,
        "heightMicrons": 1046447
      },
      {
        "widthMicrons": 640515,
        "heightMicrons": 925263
      }
    ],
    "opacity": 0.953,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0080",
    "name": "vellum book wove 111# long grain",
    "basisWeightLb": 111,
    "caliperMicrons": 1254,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 730745,
        "heightMicrons": 1057207
      },
      {
        "widthMicrons": 655443,
        "heightMicrons": 916531
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0081",
    "name": "vellum book wove 151# short grain",
    "basisWeightLb": 151,
    "caliperMicrons": 1696,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 737064,
        "heightMicrons": 1024737
      },
      {
        "widthMicrons": 643875,
        "heightMicrons": 926817
      }
    ],
    "opacity": 0.952,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0082",
    "name": "vellum book wove 97# short grain",
    "basisWeightLb": 97,
    "caliperMicrons": 1089,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 727506,
        "heightMicrons": 1049094
      },
      {
        "widthMicrons": 640338,
        "heightMicrons": 922306
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0083",
    "name": "vellum book wove 98# short grain",
    "basisWeightLb": 98,
    "caliperMicrons": 1112,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 748549,
        "heightMicrons": 1021871
      },
      {
        "widthMicrons": 645005,
        "heightMicrons": 918443
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0084",
    "name": "vellum book wove 125# long grain",
    "basisWeightLb": 125,
    "caliperMicrons": 1412,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758653,
        "heightMicrons": 1066031
      },
      {
        "widthMicrons": 643910,
        "heightMicrons": 920087
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0085",
    "name": "vellum book wove 159# long grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1783,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755040,
        "heightMicrons": 1066149
      },
      {
        "widthMicrons": 645553,
        "heightMicrons": 917227
      }
    ],
    "opacity": 0.931,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0086",
    "name": "vellum book wove 106# long grain",
    "basisWeightLb": 106,
    "caliperMicrons": 1198,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726953,
        "heightMicrons": 1052460
      },
      {
        "widthMicrons": 652258,
        "heightMicrons": 927839
      }
    ],
    "opacity": 0.91,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0087",
    "name": "vellum book wove 101# long grain",
    "basisWeightLb": 101,
    "caliperMicrons": 1144,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 747289,
        "heightMicrons": 1056345
      },
      {
        "widthMicrons": 640555,
        "heightMicrons": 922998
      }
    ],
    "opacity": 0.887,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0088",
    "name": "vellum book wove 123# short grain",
    "basisWeightLb": 123,
    "caliperMicrons": 1394,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758960,
        "heightMicrons": 1044774
      },
      {
        "widthMicrons": 652647,
        "heightMicrons": 932270
      }
    ],
    "opacity": 0.917,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0089",
    "name": "vellum book wove 83# long grain",
    "basisWeightLb": 83,
    "caliperMicrons": 946,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 746154,
        "heightMicrons": 1024610
      },
      {
        "widthMicrons": 645781,
        "heightMicrons": 920132
      }
    ],
    "opacity": 0.911,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0090",
    "name": "vellum book wove 102# short grain",
    "basisWeightLb": 102,
    "caliperMicrons": 1145,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 738877,
        "heightMicrons": 1067892
      },
      {
        "widthMicrons": 646886,
        "heightMicrons": 924632
      }
    ],
    "opacity": 0.887,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0091",
    "name": "vellum book wove 88# short grain",
    "basisWeightLb": 88,
    "caliperMicrons": 995,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 733267,
        "heightMicrons": 1066153
      },
      {
        "widthMicrons": 651411,
        "heightMicrons": 916252
      }
    ],
    "opacity": 0.933,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0092",
    "name": "vellum book wove 63# short grain",
    "basisWeightLb": 63,
    "caliperMicrons": 718,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 746627,
        "heightMicrons": 1061875
      },
      {
        "widthMicrons": 656084,
        "heightMicrons": 923542
      }
    ],
    "opacity": 0.934,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0093",
    "name": "vellum book wove 136# long grain",
    "basisWeightLb": 136,
    "caliperMicrons": 1538,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758616,
        "heightMicrons": 1030445
      },
      {
        "widthMicrons": 641822,
        "heightMicrons": 921327
      }
    ],
    "opacity": 0.927,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0094",
    "name": "vellum book wove 119# long grain",
    "basisWeightLb": 119,
    "caliperMicrons": 1350,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725263,
        "heightMicrons": 1064222
      },
      {
        "widthMicrons": 649664,
        "heightMicrons": 914571
      }
    ],
    "opacity": 0.976,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0095",
    "name": "vellum book wove 166# short grain",
    "basisWeightLb": 166,
    "caliperMicrons": 1861,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741225,
        "heightMicrons": 1040148
      },
      {
        "widthMicrons": 657801,
        "heightMicrons": 914442
      }
    ],
    "opacity": 0.911,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0096",
    "name": "vellum book wove 102# short grain",
    "basisWeightLb": 102,
    "caliperMicrons": 1144,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741932,
        "heightMicrons": 1026903
      },
      {
        "widthMicrons": 654424,
        "heightMicrons": 916489
      }
    ],
    "opacity": 0.957,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0097",
    "name": "vellum book wove 96# short grain",
    "basisWeightLb": 96,
    "caliperMicrons": 1083,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 733704,
        "heightMicrons": 1040021
      },
      {
        "widthMicrons": 645595,
        "heightMicrons": 915103
      }
    ],
    "opacity": 0.907,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0098",
    "name": "vellum book wove 129# long grain",
    "basisWeightLb": 129,
    "caliperMicrons": 1457,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 730419,
        "heightMicrons": 1052951
      },
      {
        "widthMicrons": 657820,
        "heightMicrons": 918168
      }
    ],
    "opacity": 0.901,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0099",
    "name": "vellum book wove 100# long grain",
    "basisWeightLb": 100,
    "caliperMicrons": 1133,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726680,
        "heightMicrons": 1068884
      },
      {
        "widthMicrons": 647298,
        "heightMicrons": 926440
      }
    ],
    "opacity": 0.977,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0100",
    "name": "vellum book wove 118# short grain",
    "basisWeightLb": 118,
    "caliperMicrons": 1329,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 734558,
        "heightMicrons": 1051455
      },
      {
        "widthMicrons": 643939,
        "heightMicrons": 932266
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0101",
    "name": "vellum book wove 117# short grain",
    "basisWeightLb": 117,
    "caliperMicrons": 1324,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741296,
        "heightMicrons": 1041483
      },
      {
        "widthMicrons": 644011,
        "heightMicrons": 921285
      }
    ],
    "opacity": 0.936,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0102",
    "name": "vellum book wove 141# long grain",
    "basisWeightLb": 141,
    "caliperMicrons": 1587,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 738821,
        "heightMicrons": 1058867
      },
      {
        "widthMicrons": 647676,
        "heightMicrons": 924106
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0103",
    "name": "vellum book wove 167# long grain",
    "basisWeightLb": 167,
    "caliperMicrons": 1880,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 731850,
        "heightMicrons": 1050242
      },
      {
        "widthMicrons": 648612,
        "heightMicrons": 923050
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0104",
    "name": "vellum book wove 161# long grain",
    "basisWeightLb": 161,
    "caliperMicrons": 1815,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 750968,
        "heightMicrons": 1060780
      },
      {
        "widthMicrons": 651976,
        "heightMicrons": 933113
      }
    ],
    "opacity": 0.899,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0105",
    "name": "vellum book wove 110# long grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1239,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 752017,
        "heightMicrons": 1054449
      },
      {
        "widthMicrons": 653330,
        "heightMicrons": 921207
      }
    ],
    "opacity": 0.928,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0106",
    "name": "vellum book wove 116# short grain",
    "basisWeightLb": 116,
    "caliperMicrons": 1309,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 730737,
        "heightMicrons": 1036866
      },
      {
        "widthMicrons": 642877,
        "heightMicrons": 923336
      }
    ],
    "opacity": 0.961,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0107",
    "name": "vellum book wove 156# long grain",
    "basisWeightLb": 156,
    "caliperMicrons": 1747,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726504,
        "heightMicrons": 1034366
      },
      {
        "widthMicrons": 646313,
        "heightMicrons": 932379
      }
    ],
    "opacity": 0.899,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0108",
    "name": "vellum book wove 89# long grain",
    "basisWeightLb": 89,
    "caliperMicrons": 1002,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 754452,
        "heightMicrons": 1052375
      },
      {
        "widthMicrons": 651261,
        "heightMicrons": 925214
      }
    ],
    "opacity": 0.929,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0109",
    "name": "vellum book wove 89# short grain",
    "basisWeightLb": 89,
    "caliperMicrons": 999,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757705,
        "heightMicrons": 1023994
      },
      {
        "widthMicrons": 648043,
        "heightMicrons": 918302
      }
    ],
    "opacity": 0.934,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0110",
    "name": "vellum book wove 177# long grain",
    "basisWeightLb": 177,
    "caliperMicrons": 1993,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744150,
        "heightMicrons": 1039561
      },
      {
        "widthMicrons": 638671,
        "heightMicrons": 931229
      }
    ],
    "opacity": 0.94,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0111",
    "name": "vellum book wove 152# long grain",
    "basisWeightLb": 152,
    "caliperMicrons": 1720,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 746988,
        "heightMicrons": 1038286
      },
      {
        "widthMicrons": 656493,
        "heightMicrons": 916461
      }
    ],
    "opacity": 0.945,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0112",
    "name": "vellum book wove 164# short grain",
    "basisWeightLb": 164,
    "caliperMicrons": 1839,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751523,
        "heightMicrons": 1020077
      },
      {
        "widthMicrons": 642993,
        "heightMicrons": 930240
      }
    ],
    "opacity": 0.886,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0113",
    "name": "vellum book wove 108# long grain",
    "basisWeightLb": 108,
    "caliperMicrons": 1223,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 728823,
        "heightMicrons": 1066965
      },
      {
        "widthMicrons": 639852,
        "heightMicrons": 923998
      }
    ],
    "opacity": 0.937,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0114",
    "name": "vellum book wove 167# long grain",
    "basisWeightLb": 167,
    "caliperMicrons": 1873,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 723438,
        "heightMicrons": 1028948
      },
      {
        "widthMicrons": 647525,
        "heightMicrons": 923226
      }
    ],
    "opacity": 0.939,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0115",
    "name": "vellum book wove 100# short grain",
    "basisWeightLb": 100,
    "caliperMicrons": 1128,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 746542,
        "heightMicrons": 1036005
      },
      {
        "widthMicrons": 644818,
        "heightMicrons": 918148
      }
    ],
    "opacity": 0.932,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0116",
    "name": "vellum book wove 140# long grain",
    "basisWeightLb": 140,
    "caliperMicrons": 1576,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 741142,
        "heightMicrons": 1030662
      },
      {
        "widthMicrons": 638135,
        "heightMicrons": 927524
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0117",
    "name": "vellum book wove 115# long grain",
    "basisWeightLb": 115,
    "caliperMicrons": 1303,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749487,
        "heightMicrons": 1029385
      },
      {
        "widthMicrons": 653682,
        "heightMicrons": 927388
      }
    ],
    "opacity": 0.932,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0118",
    "name": "vellum book wove 69# long grain",
    "basisWeightLb": 69,
    "caliperMicrons": 779,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 734299,
        "heightMicrons": 1023748
      },
      {
        "widthMicrons": 645724,
        "heightMicrons": 920645
      }
    ],
    "opacity": 0.941,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0119",
    "name": "vellum book wove 160# short grain",
    "basisWeightLb": 160,
    "caliperMicrons": 1798,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 727586,
        "heightMicrons": 1054918
      },
      {
        "widthMicrons": 647548,
        "heightMicrons": 922259
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0120",
    "name": "vellum book wove 65# long grain",
    "basisWeightLb": 65,
    "caliperMicrons": 740,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725113,
        "heightMicrons": 1041529
      },
      {
        "widthMicrons": 654830,
        "heightMicrons": 914109
      }
    ],
    "opacity": 0.926,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0121",
    "name": "vellum book wove 90# short grain",
    "basisWeightLb": 90,
    "caliperMicrons": 1020,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 738030,
        "heightMicrons": 1029049
      },
      {
        "widthMicrons": 651276,
        "heightMicrons": 922305
      }
    ],
    "opacity": 0.943,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0122",
    "name": "vellum book wove 63# long grain",
    "basisWeightLb": 63,
    "caliperMicrons": 720,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755462,
        "heightMicrons": 1035498
      },
      {
        "widthMicrons": 639693,
        "heightMicrons": 927708
      }
    ],
    "opacity": 0.973,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0123",
    "name": "vellum book wove 167# short grain",
    "basisWeightLb": 167,
    "caliperMicrons": 1888,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 746171,
        "heightMicrons": 1041925
      },
      {
        "widthMicrons": 642316,
        "heightMicrons": 930822
      }
    ],
    "opacity": 0.97,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0124",
    "name": "vellum book wove 81# short grain",
    "basisWeightLb": 81,
    "caliperMicrons": 911,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 728473,
        "heightMicrons": 1068964
      },
      {
        "widthMicrons": 644730,
        "heightMicrons": 919272
      }
    ],
    "opacity": 0.945,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0125",
    "name": "vellum book wove 79# short grain",
    "basisWeightLb": 79,
    "caliperMicrons": 889,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 750318,
        "heightMicrons": 1061450
      },
      {
        "widthMicrons": 644597,
        "heightMicrons": 921049
      }
    ],
    "opacity": 0.927,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0126",
    "name": "vellum book wove 158# short grain",
    "basisWeightLb": 158,
    "caliperMicrons": 1773,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 755489,
        "heightMicrons": 1064024
      },
      {
        "widthMicrons": 649887,
        "heightMicrons": 926168
      }
    ],
    "opacity": 0.964,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0127",
    "name": "vellum book wove 166# short grain",
    "basisWeightLb": 166,
    "caliperMicrons": 1866,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 743264,
        "heightMicrons": 1049524
      },
      {
        "widthMicrons": 644122,
        "heightMicrons": 933764
      }
    ],
    "opacity": 0.918,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0128",
    "name": "vellum book wove 86# short grain",
    "basisWeightLb": 86,
    "caliperMicrons": 970,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 752955,
        "heightMicrons": 1031258
      },
      {
        "widthMicrons": 644588,
        "heightMicrons": 927098
      }
    ],
    "opacity": 0.979,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0129",
    "name": "vellum book wove 172# long grain",
    "basisWeightLb": 172,
    "caliperMicrons": 1937,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 724643,
        "heightMicrons": 1036376
      },
      {
        "widthMicrons": 643516,
        "heightMicrons": 919562
      }
    ],
    "opacity": 0.954,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0130",
    "name": "vellum book wove 145# short grain",
    "basisWeightLb": 145,
    "caliperMicrons": 1640,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 752994,
        "heightMicrons": 1068419
      },
      {
        "widthMicrons": 643558,
        "heightMicrons": 926846
      }
    ],
    "opacity": 0.965,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0131",
    "name": "vellum book wove 98# short grain",
    "basisWeightLb": 98,
    "caliperMicrons": 1107,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744435,
        "heightMicrons": 1031763
      },
      {
        "widthMicrons": 646090,
        "heightMicrons": 932082
      }
    ],
    "opacity": 0.895,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0132",
    "name": "vellum book wove 67# long grain",
    "basisWeightLb": 67,
    "caliperMicrons": 757,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 748280,
        "heightMicrons": 1029141
      },
      {
        "widthMicrons": 639106,
        "heightMicrons": 920536
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0133",
    "name": "vellum book wove 136# short grain",
    "basisWeightLb": 136,
    "caliperMicrons": 1536,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751756,
        "heightMicrons": 1033510
      },
      {
        "widthMicrons": 645436,
        "heightMicrons": 915083
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0134",
    "name": "vellum book wove 89# long grain",
    "basisWeightLb": 89,
    "caliperMicrons": 998,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749958,
        "heightMicrons": 1029725
      },
      {
        "widthMicrons": 657065,
        "heightMicrons": 919609
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0135",
    "name": "vellum book wove 152# long grain",
    "basisWeightLb": 152,
    "caliperMicrons": 1720,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 736067,
        "heightMicrons": 1057215
      },
      {
        "widthMicrons": 647333,
        "heightMicrons": 924886
      }
    ],
    "opacity": 0.928,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0136",
    "name": "vellum book wove 67# long grain",
    "basisWeightLb": 67,
    "caliperMicrons": 754,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 747461,
        "heightMicrons": 1024252
      },
      {
        "widthMicrons": 657658,
        "heightMicrons": 928681
      }
    ],
    "opacity": 0.941,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0137",
    "name": "vellum book wove 127# short grain",
    "basisWeightLb": 127,
    "caliperMicrons": 1438,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 723573,
        "heightMicrons": 1049233
      },
      {
        "widthMicrons": 640866,
        "heightMicrons": 927576
      }
    ],
    "opacity": 0.927,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0138",
    "name": "vellum book wove 158# short grain",
    "basisWeightLb": 158,
    "caliperMicrons": 1785,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 724962,
        "heightMicrons": 1049654
      },
      {
        "widthMicrons": 650277,
        "heightMicrons": 918751
      }
    ],
    "opacity": 0.97,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0139",
    "name": "vellum book wove 79# long grain",
    "basisWeightLb": 79,
    "caliperMicrons": 888,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749179,
        "heightMicrons": 1045593
      },
      {
        "widthMicrons": 641006,
        "heightMicrons": 931359
      }
    ],
    "opacity": 0.925,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0140",
    "name": "vellum book wove 139# short grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1559,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754239,
        "heightMicrons": 1043829
      },
      {
        "widthMicrons": 655485,
        "heightMicrons": 924227
      }
    ],
    "opacity": 0.892,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0141",
    "name": "vellum book wove 79# long grain",
    "basisWeightLb": 79,
    "caliperMicrons": 894,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 737343,
        "heightMicrons": 1036067
      },
      {
        "widthMicrons": 656299,
        "heightMicrons": 916369
      }
    ],
    "opacity": 0.9,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0142",
    "name": "vellum book wove 85# long grain",
    "basisWeightLb": 85,
    "caliperMicrons": 954,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 742053,
        "heightMicrons": 1060537
      },
      {
        "widthMicrons": 647934,
        "heightMicrons": 920882
      }
    ],
    "opacity": 0.897,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0143",
    "name": "vellum book wove 160# long grain",
    "basisWeightLb": 160,
    "caliperMicrons": 1806,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 756321,
        "heightMicrons": 1020376
      },
      {
        "widthMicrons": 647355,
        "heightMicrons": 930684
      }
    ],
    "opacity": 0.953,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0144",
    "name": "vellum book wove 156# short grain",
    "basisWeightLb": 156,
    "caliperMicrons": 1754,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 730793,
        "heightMicrons": 1038522
      },
      {
        "widthMicrons": 650876,
        "heightMicrons": 931413
      }
    ],
    "opacity": 0.882,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0145",
    "name": "vellum book wove 155# long grain",
    "basisWeightLb": 155,
    "caliperMicrons": 1752,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745406,
        "heightMicrons": 1069708
      },
      {
        "widthMicrons": 640491,
        "heightMicrons": 919279
      }
    ],
    "opacity": 0.915,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0146",
    "name": "vellum book wove 146# long grain",
    "basisWeightLb": 146,
    "caliperMicrons": 1647,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 736665,
        "heightMicrons": 1036121
      },
      {
        "widthMicrons": 645326,
        "heightMicrons": 928081
      }
    ],
    "opacity": 0.917,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0147",
    "name": "vellum book wove 159# long grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1789,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744595,
        "heightMicrons": 1066949
      },
      {
        "widthMicrons": 647349,
        "heightMicrons": 923045
      }
    ],
    "opacity": 0.885,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0148",
    "name": "vellum book wove 141# long grain",
    "basisWeightLb": 141,
    "caliperMicrons": 1589,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 723332,
        "heightMicrons": 1026622
      },
      {
        "widthMicrons": 648437,
        "heightMicrons": 920675
      }
    ],
    "opacity": 0.98,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0149",
    "name": "vellum book wove 125# short grain",
    "basisWeightLb": 125,
    "caliperMicrons": 1411,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 729047,
        "heightMicrons": 1045578
      },
      {
        "widthMicrons": 653734,
        "heightMicrons": 923408
      }
    ],
    "opacity": 0.904,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0150",
    "name": "vellum book wove 153# long grain",
    "basisWeightLb": 153,
    "caliperMicrons": 1729,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 732999,
        "heightMicrons": 1048125
      },
      {
        "widthMicrons": 642279,
        "heightMicrons": 916785
      }
    ],
    "opacity": 0.897,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0151",
    "name": "vellum book wove 78# short grain",
    "basisWeightLb": 78,
    "caliperMicrons": 885,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758397,
        "heightMicrons": 1023215
      },
      {
        "widthMicrons": 638166,
        "heightMicrons": 915680
      }
    ],
    "opacity": 0.92,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0152",
    "name": "vellum book wove 103# short grain",
    "basisWeightLb": 103,
    "caliperMicrons": 1170,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 726443,
        "heightMicrons": 1020902
      },
      {
        "widthMicrons": 657127,
        "heightMicrons": 920227
      }
    ],
    "opacity": 0.976,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0153",
    "name": "vellum book wove 123# short grain",
    "basisWeightLb": 123,
    "caliperMicrons": 1395,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 759375,
        "heightMicrons": 1021254
      },
      {
        "widthMicrons": 639263,
        "heightMicrons": 926572
      }
    ],
    "opacity": 0.97,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0154",
    "name": "vellum book wove 112# long grain",
    "basisWeightLb": 112,
    "caliperMicrons": 1269,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 730246,
        "heightMicrons": 1057219
      },
      {
        "widthMicrons": 646271,
        "heightMicrons": 927992
      }
    ],
    "opacity": 0.938,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0155",
    "name": "vellum book wove 61# long grain",
    "basisWeightLb": 61,
    "caliperMicrons": 700,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 724721,
        "heightMicrons": 1035388
      },
      {
        "widthMicrons": 651655,
        "heightMicrons": 920333
      }
    ],
    "opacity": 0.961,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0156",
    "name": "vellum book wove 69# short grain",
    "basisWeightLb": 69,
    "caliperMicrons": 776,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 732799,
        "heightMicrons": 1055559
      },
      {
        "widthMicrons": 651214,
        "heightMicrons": 914373
      }
    ],
    "opacity": 0.949,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0157",
    "name": "vellum book wove 169# long grain",
    "basisWeightLb": 169,
    "caliperMicrons": 1907,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725953,
        "heightMicrons": 1054982
      },
      {
        "widthMicrons": 639255,
        "heightMicrons": 926283
      }
    ],
    "opacity": 0.892,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0158",
    "name": "vellum book wove 79# short grain",
    "basisWeightLb": 79,
    "caliperMicrons": 887,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 742102,
        "heightMicrons": 1056717
      },
      {
        "widthMicrons": 649430,
        "heightMicrons": 915493
      }
    ],
    "opacity": 0.934,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0159",
    "name": "vellum book wove 110# long grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1234,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 757885,
        "heightMicrons": 1067761
      },
      {
        "widthMicrons": 649366,
        "heightMicrons": 917494
      }
    ],
    "opacity": 0.883,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0160",
    "name": "vellum book wove 153# long grain",
    "basisWeightLb": 153,
    "caliperMicrons": 1719,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 752080,
        "heightMicrons": 1064347
      },
      {
        "widthMicrons": 653202,
        "heightMicrons": 917321
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0161",
    "name": "vellum book wove 138# long grain",
    "basisWeightLb": 138,
    "caliperMicrons": 1549,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 754631,
        "heightMicrons": 1069726
      },
      {
        "widthMicrons": 651289,
        "heightMicrons": 929891
      }
    ],
    "opacity": 0.925,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0162",
    "name": "vellum book wove 140# long grain",
    "basisWeightLb": 140,
    "caliperMicrons": 1574,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 753141,
        "heightMicrons": 1047989
      },
      {
        "widthMicrons": 656698,
        "heightMicrons": 925088
      }
    ],
    "opacity": 0.933,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0163",
    "name": "vellum book wove 146# long grain",
    "basisWeightLb": 146,
    "caliperMicrons": 1652,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 733609,
        "heightMicrons": 1033100
      },
      {
        "widthMicrons": 651422,
        "heightMicrons": 914058
      }
    ],
    "opacity": 0.905,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0164",
    "name": "vellum book wove 110# long grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1240,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 750740,
        "heightMicrons": 1035390
      },
      {
        "widthMicrons": 650168,
        "heightMicrons": 929306
      }
    ],
    "opacity": 0.891,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0165",
    "name": "vellum book wove 74# short grain",
    "basisWeightLb": 74,
    "caliperMicrons": 844,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751674,
        "heightMicrons": 1032473
      },
      {
        "widthMicrons": 644757,
        "heightMicrons": 926471
      }
    ],
    "opacity": 0.925,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0166",
    "name": "vellum book wove 136# long grain",
    "basisWeightLb": 136,
    "caliperMicrons": 1529,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 724007,
        "heightMicrons": 1031023
      },
      {
        "widthMicrons": 638325,
        "heightMicrons": 931781
      }
    ],
    "opacity": 0.976,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0167",
    "name": "vellum book wove 103# long grain",
    "basisWeightLb": 103,
    "caliperMicrons": 1166,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 732853,
        "heightMicrons": 1025185
      },
      {
        "widthMicrons": 653025,
        "heightMicrons": 914171
      }
    ],
    "opacity": 0.943,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0168",
    "name": "vellum book wove 165# short grain",
    "basisWeightLb": 165,
    "caliperMicrons": 1866,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 737333,
        "heightMicrons": 1063381
      },
      {
        "widthMicrons": 647834,
        "heightMicrons": 922041
      }
    ],
    "opacity": 0.92,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0169",
    "name": "vellum book wove 62# long grain",
    "basisWeightLb": 62,
    "caliperMicrons": 697,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 751289,
        "heightMicrons": 1043073
      },
      {
        "widthMicrons": 643718,
        "heightMicrons": 917423
      }
    ],
    "opacity": 0.904,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0170",
    "name": "vellum book wove 67# long grain",
    "basisWeightLb": 67,
    "caliperMicrons": 757,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 752377,
        "heightMicrons": 1059460
      },
      {
        "widthMicrons": 651304,
        "heightMicrons": 922225
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0171",
    "name": "vellum book wove 66# long grain",
    "basisWeightLb": 66,
    "caliperMicrons": 741,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749121,
        "heightMicrons": 1038592
      },
      {
        "widthMicrons": 640850,
        "heightMicrons": 928647
      }
    ],
    "opacity": 0.916,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0172",
    "name": "vellum book wove 82# long grain",
    "basisWeightLb": 82,
    "caliperMicrons": 933,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 737591,
        "heightMicrons": 1024831
      },
      {
        "widthMicrons": 648162,
        "heightMicrons": 926518
      }
    ],
    "opacity": 0.88,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0173",
    "name": "vellum book wove 135# short grain",
    "basisWeightLb": 135,
    "caliperMicrons": 1519,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 739717,
        "heightMicrons": 1067354
      },
      {
        "widthMicrons": 655869,
        "heightMicrons": 928633
      }
    ],
    "opacity": 0.917,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0174",
    "name": "vellum book wove 86# short grain",
    "basisWeightLb": 86,
    "caliperMicrons": 970,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 749256,
        "heightMicrons": 1064993
      },
      {
        "widthMicrons": 642992,
        "heightMicrons": 919186
      }
    ],
    "opacity": 0.932,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0175",
    "name": "vellum book wove 91# long grain",
    "basisWeightLb": 91,
    "caliperMicrons": 1030,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 746073,
        "heightMicrons": 1059285
      },
      {
        "widthMicrons": 655134,
        "heightMicrons": 921763
      }
    ],
    "opacity": 0.948,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0176",
    "name": "vellum book wove 146# short grain",
    "basisWeightLb": 146,
    "caliperMicrons": 1638,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 740551,
        "heightMicrons": 1059082
      },
      {
        "widthMicrons": 640828,
        "heightMicrons": 928882
      }
    ],
    "opacity": 0.913,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0177",
    "name": "vellum book wove 60# short grain",
    "basisWeightLb": 60,
    "caliperMicrons": 676,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 742083,
        "heightMicrons": 1027865
      },
      {
        "widthMicrons": 644139,
        "heightMicrons": 919027
      }
    ],
    "opacity": 0.977,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0178",
    "name": "vellum book wove 136# long grain",
    "basisWeightLb": 136,
    "caliperMicrons": 1527,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 732967,
        "heightMicrons": 1055444
      },
      {
        "widthMicrons": 647974,
        "heightMicrons": 929315
      }
    ],
    "opacity": 0.974,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0179",
    "name": "vellum book wove 61# long grain",
    "basisWeightLb": 61,
    "caliperMicrons": 684,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 748223,
        "heightMicrons": 1060274
      },
      {
        "widthMicrons": 640781,
        "heightMicrons": 919337
      }
    ],
    "opacity": 0.968,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0180",
    "name": "vellum book wove 130# long grain",
    "basisWeightLb": 130,
    "caliperMicrons": 1460,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758747,
        "heightMicrons": 1062835
      },
      {
        "widthMicrons": 647572,
        "heightMicrons": 914404
      }
    ],
    "opacity": 0.9,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0181",
    "name": "vellum book wove 127# long grain",
    "basisWeightLb": 127,
    "caliperMicrons": 1426,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 759623,
        "heightMicrons": 1020225
      },
      {
        "widthMicrons": 655709,
        "heightMicrons": 926399
      }
    ],
    "opacity": 0.905,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0182",
    "name": "vellum book wove 80# short grain",
    "basisWeightLb": 80,
    "caliperMicrons": 897,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735043,
        "heightMicrons": 1053680
      },
      {
        "widthMicrons": 650055,
        "heightMicrons": 921036
      }
    ],
    "opacity": 0.975,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0183",
    "name": "vellum book wove 72# short grain",
    "basisWeightLb": 72,
    "caliperMicrons": 819,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744767,
        "heightMicrons": 1059782
      },
      {
        "widthMicrons": 657176,
        "heightMicrons": 917275
      }
    ],
    "opacity": 0.975,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0184",
    "name": "vellum book wove 141# short grain",
    "basisWeightLb": 141,
    "caliperMicrons": 1594,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 736025,
        "heightMicrons": 1030482
      },
      {
        "widthMicrons": 657767,
        "heightMicrons": 914596
      }
    ],
    "opacity": 0.923,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0185",
    "name": "vellum book wove 179# short grain",
    "basisWeightLb": 179,
    "caliperMicrons": 2020,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 737974,
        "heightMicrons": 1032847
      },
      {
        "widthMicrons": 642765,
        "heightMicrons": 922343
      }
    ],
    "opacity": 0.889,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0186",
    "name": "vellum book wove 124# long grain",
    "basisWeightLb": 124,
    "caliperMicrons": 1394,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 722861,
        "heightMicrons": 1031097
      },
      {
        "widthMicrons": 652232,
        "heightMicrons": 930669
      }
    ],
    "opacity": 0.974,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0187",
    "name": "vellum book wove 115# long grain",
    "basisWeightLb": 115,
    "caliperMicrons": 1290,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 733067,
        "heightMicrons": 1044222
      },
      {
        "widthMicrons": 650388,
        "heightMicrons": 917955
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0188",
    "name": "vellum book wove 64# long grain",
    "basisWeightLb": 64,
    "caliperMicrons": 732,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 738260,
        "heightMicrons": 1060825
      },
      {
        "widthMicrons": 641567,
        "heightMicrons": 924174
      }
    ],
    "opacity": 0.926,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0189",
    "name": "vellum book wove 170# short grain",
    "basisWeightLb": 170,
    "caliperMicrons": 1915,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 730606,
        "heightMicrons": 1058392
      },
      {
        "widthMicrons": 654751,
        "heightMicrons": 927419
      }
    ],
    "opacity": 0.885,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0190",
    "name": "vellum book wove 154# long grain",
    "basisWeightLb": 154,
    "caliperMicrons": 1738,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 730090,
        "heightMicrons": 1042598
      },
      {
        "widthMicrons": 640278,
        "heightMicrons": 925331
      }
    ],
    "opacity": 0.925,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0191",
    "name": "vellum book wove 100# short grain",
    "basisWeightLb": 100,
    "caliperMicrons": 1124,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 720769,
        "heightMicrons": 1043504
      },
      {
        "widthMicrons": 643481,
        "heightMicrons": 930643
      }
    ],
    "opacity": 0.902,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0192",
    "name": "vellum book wove 148# short grain",
    "basisWeightLb": 148,
    "caliperMicrons": 1675,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754685,
        "heightMicrons": 1057186
      },
      {
        "widthMicrons": 641849,
        "heightMicrons": 915656
      }
    ],
    "opacity": 0.933,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0193",
    "name": "vellum book wove 102# short grain",
    "basisWeightLb": 102,
    "caliperMicrons": 1144,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 724733,
        "heightMicrons": 1039350
      },
      {
        "widthMicrons": 655632,
        "heightMicrons": 920553
      }
    ],
    "opacity": 0.934,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0194",
    "name": "vellum book wove 179# short grain",
    "basisWeightLb": 179,
    "caliperMicrons": 2021,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758688,
        "heightMicrons": 1044752
      },
      {
        "widthMicrons": 656525,
        "heightMicrons": 933519
      }
    ],
    "opacity": 0.915,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0195",
    "name": "vellum book wove 162# long grain",
    "basisWeightLb": 162,
    "caliperMicrons": 1825,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726737,
        "heightMicrons": 1067868
      },
      {
        "widthMicrons": 640298,
        "heightMicrons": 924959
      }
    ],
    "opacity": 0.902,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0196",
    "name": "vellum book wove 145# short grain",
    "basisWeightLb": 145,
    "caliperMicrons": 1633,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 730945,
        "heightMicrons": 1068660
      },
      {
        "widthMicrons": 653635,
        "heightMicrons": 923786
      }
    ],
    "opacity": 0.91,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0197",
    "name": "vellum book wove 179# long grain",
    "basisWeightLb": 179,
    "caliperMicrons": 2006,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 730691,
        "heightMicrons": 1069132
      },
      {
        "widthMicrons": 655927,
        "heightMicrons": 930722
      }
    ],
    "opacity": 0.957,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0198",
    "name": "vellum book wove 64# short grain",
    "basisWeightLb": 64,
    "caliperMicrons": 727,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 724824,
        "heightMicrons": 1022661
      },
      {
        "widthMicrons": 657161,
        "heightMicrons": 923866
      }
    ],
    "opacity": 0.969,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0199",
    "name": "vellum book wove 125# long grain",
    "basisWeightLb": 125,
    "caliperMicrons": 1416,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755132,
        "heightMicrons": 1021666
      },
      {
        "widthMicrons": 640977,
        "heightMicrons": 919183
      }
    ],
    "opacity": 0.959,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0200",
    "name": "vellum book wove 94# short grain",
    "basisWeightLb": 94,
    "caliperMicrons": 1054,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 720351,
        "heightMicrons": 1057319
      },
      {
        "widthMicrons": 643872,
        "heightMicrons": 927121
      }
    ],
    "opacity": 0.938,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0201",
    "name": "vellum book wove 110# long grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1244,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 751489,
        "heightMicrons": 1037599
      },
      {
        "widthMicrons": 652006,
        "heightMicrons": 925960
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0202",
    "name": "vellum book wove 114# long grain",
    "basisWeightLb": 114,
    "caliperMicrons": 1285,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 747245,
        "heightMicrons": 1060351
      },
      {
        "widthMicrons": 653238,
        "heightMicrons": 933801
      }
    ],
    "opacity": 0.915,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0203",
    "name": "vellum book wove 127# short grain",
    "basisWeightLb": 127,
    "caliperMicrons": 1433,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 736742,
        "heightMicrons": 1044266
      },
      {
        "widthMicrons": 642490,
        "heightMicrons": 931502
      }
    ],
    "opacity": 0.893,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0204",
    "name": "vellum book wove 107# long grain",
    "basisWeightLb": 107,
    "caliperMicrons": 1215,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726521,
        "heightMicrons": 1047431
      },
      {
        "widthMicrons": 649103,
        "heightMicrons": 932557
      }
    ],
    "opacity": 0.979,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0205",
    "name": "vellum book wove 141# short grain",
    "basisWeightLb": 141,
    "caliperMicrons": 1584,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 739994,
        "heightMicrons": 1055675
      },
      {
        "widthMicrons": 654903,
        "heightMicrons": 928661
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0206",
    "name": "vellum book wove 68# long grain",
    "basisWeightLb": 68,
    "caliperMicrons": 778,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 736995,
        "heightMicrons": 1069376
      },
      {
        "widthMicrons": 644513,
        "heightMicrons": 928139
      }
    ],
    "opacity": 0.934,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0207",
    "name": "vellum book wove 78# long grain",
    "basisWeightLb": 78,
    "caliperMicrons": 890,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 721174,
        "heightMicrons": 1050626
      },
      {
        "widthMicrons": 641236,
        "heightMicrons": 927813
      }
    ],
    "opacity": 0.969,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0208",
    "name": "vellum book wove 121# long grain",
    "basisWeightLb": 121,
    "caliperMicrons": 1361,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 722132,
        "heightMicrons": 1048383
      },
      {
        "widthMicrons": 652498,
        "heightMicrons": 933107
      }
    ],
    "opacity": 0.895,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0209",
    "name": "vellum book wove 104# long grain",
    "basisWeightLb": 104,
    "caliperMicrons": 1168,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 732842,
        "heightMicrons": 1067496
      },
      {
        "widthMicrons": 653603,
        "heightMicrons": 929658
      }
    ],
    "opacity": 0.943,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0210",
    "name": "vellum book wove 117# long grain",
    "basisWeightLb": 117,
    "caliperMicrons": 1315,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745774,
        "heightMicrons": 1057195
      },
      {
        "widthMicrons": 642593,
        "heightMicrons": 933098
      }
    ],
    "opacity": 0.96,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0211",
    "name": "vellum book wove 83# long grain",
    "basisWeightLb": 83,
    "caliperMicrons": 933,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 743883,
        "heightMicrons": 1035593
      },
      {
        "widthMicrons": 652829,
        "heightMicrons": 927526
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0212",
    "name": "vellum book wove 157# short grain",
    "basisWeightLb": 157,
    "caliperMicrons": 1765,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735301,
        "heightMicrons": 1065154
      },
      {
        "widthMicrons": 650863,
        "heightMicrons": 929164
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0213",
    "name": "vellum book wove 178# long grain",
    "basisWeightLb": 178,
    "caliperMicrons": 2000,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 735219,
        "heightMicrons": 1041486
      },
      {
        "widthMicrons": 657307,
        "heightMicrons": 922087
      }
    ],
    "opacity": 0.977,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0214",
    "name": "vellum book wove 109# long grain",
    "basisWeightLb": 109,
    "caliperMicrons": 1237,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 751332,
        "heightMicrons": 1024270
      },
      {
        "widthMicrons": 639910,
        "heightMicrons": 919913
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0215",
    "name": "vellum book wove 163# long grain",
    "basisWeightLb": 163,
    "caliperMicrons": 1826,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 737140,
        "heightMicrons": 1050868
      },
      {
        "widthMicrons": 654635,
        "heightMicrons": 922775
      }
    ],
    "opacity": 0.929,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0216",
    "name": "vellum book wove 89# short grain",
    "basisWeightLb": 89,
    "caliperMicrons": 997,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 738356,
        "heightMicrons": 1063585
      },
      {
        "widthMicrons": 638502,
        "heightMicrons": 915735
      }
    ],
    "opacity": 0.881,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0217",
    "name": "vellum book wove 111# short grain",
    "basisWeightLb": 111,
    "caliperMicrons": 1250,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754948,
        "heightMicrons": 1039251
      },
      {
        "widthMicrons": 639937,
        "heightMicrons": 927374
      }
    ],
    "opacity": 0.895,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0218",
    "name": "vellum book wove 144# long grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1618,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 739312,
        "heightMicrons": 1054018
      },
      {
        "widthMicrons": 639570,
        "heightMicrons": 917247
      }
    ],
    "opacity": 0.928,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0219",
    "name": "vellum book wove 100# long grain",
    "basisWeightLb": 100,
    "caliperMicrons": 1124,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745887,
        "heightMicrons": 1060039
      },
      {
        "widthMicrons": 638354,
        "heightMicrons": 920128
      }
    ],
    "opacity": 0.889,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0220",
    "name": "vellum book wove 179# long grain",
    "basisWeightLb": 179,
    "caliperMicrons": 2007,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749516,
        "heightMicrons": 1031684
      },
      {
        "widthMicrons": 640524,
        "heightMicrons": 915469
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0221",
    "name": "vellum book wove 127# short grain",
    "basisWeightLb": 127,
    "caliperMicrons": 1434,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 733151,
        "heightMicrons": 1034452
      },
      {
        "widthMicrons": 653966,
        "heightMicrons": 917739
      }
    ],
    "opacity": 0.921,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0222",
    "name": "vellum book wove 75# long grain",
    "basisWeightLb": 75,
    "caliperMicrons": 852,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 752732,
        "heightMicrons": 1023848
      },
      {
        "widthMicrons": 647323,
        "heightMicrons": 929231
      }
    ],
    "opacity": 0.965,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0223",
    "name": "vellum book wove 155# short grain",
    "basisWeightLb": 155,
    "caliperMicrons": 1741,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 720118,
        "heightMicrons": 1066364
      },
      {
        "widthMicrons": 654957,
        "heightMicrons": 930465
      }
    ],
    "opacity": 0.898,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0224",
    "name": "vellum book wove 150# short grain",
    "basisWeightLb": 150,
    "caliperMicrons": 1689,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 753066,
        "heightMicrons": 1050494
      },
      {
        "widthMicrons": 657711,
        "heightMicrons": 926716
      }
    ],
    "opacity": 0.956,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0225",
    "name": "vellum book wove 118# short grain",
    "basisWeightLb": 118,
    "caliperMicrons": 1326,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 750986,
        "heightMicrons": 1049583
      },
      {
        "widthMicrons": 652589,
        "heightMicrons": 916086
      }
    ],
    "opacity": 0.891,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0226",
    "name": "vellum book wove 151# short grain",
    "basisWeightLb": 151,
    "caliperMicrons": 1704,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 736652,
        "heightMicrons": 1067633
      },
      {
        "widthMicrons": 656494,
        "heightMicrons": 930286
      }
    ],
    "opacity": 0.972,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0227",
    "name": "vellum book wove 155# long grain",
    "basisWeightLb": 155,
    "caliperMicrons": 1754,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 751607,
        "heightMicrons": 1022297
      },
      {
        "widthMicrons": 652719,
        "heightMicrons": 922949
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0228",
    "name": "vellum book wove 75# long grain",
    "basisWeightLb": 75,
    "caliperMicrons": 853,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 739619,
        "heightMicrons": 1029696
      },
      {
        "widthMicrons": 641164,
        "heightMicrons": 921694
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0229",
    "name": "vellum book wove 120# short grain",
    "basisWeightLb": 120,
    "caliperMicrons": 1355,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 726859,
        "heightMicrons": 1052721
      },
      {
        "widthMicrons": 638753,
        "heightMicrons": 915222
      }
    ],
    "opacity": 0.895,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0230",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 733,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 753177,
        "heightMicrons": 1026125
      },
      {
        "widthMicrons": 645578,
        "heightMicrons": 921380
      }
    ],
    "opacity": 0.943,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0231",
    "name": "vellum book wove 125# long grain",
    "basisWeightLb": 125,
    "caliperMicrons": 1400,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 722309,
        "heightMicrons": 1033668
      },
      {
        "widthMicrons": 647730,
        "heightMicrons": 927750
      }
    ],
    "opacity": 0.96,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0232",
    "name": "vellum book wove 101# short grain",
    "basisWeightLb": 101,
    "caliperMicrons": 1142,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 739466,
        "heightMicrons": 1059019
      },
      {
        "widthMicrons": 657333,
        "heightMicrons": 924574
      }
    ],
    "opacity": 0.901,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0233",
    "name": "vellum book wove 107# long grain",
    "basisWeightLb": 107,
    "caliperMicrons": 1203,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744668,
        "heightMicrons": 1032571
      },
      {
        "widthMicrons": 650337,
        "heightMicrons": 929421
      }
    ],
    "opacity": 0.92,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0234",
    "name": "vellum book wove 90# long grain",
    "basisWeightLb": 90,
    "caliperMicrons": 1011,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755713,
        "heightMicrons": 1065090
      },
      {
        "widthMicrons": 642910,
        "heightMicrons": 922646
      }
    ],
    "opacity": 0.973,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0235",
    "name": "vellum book wove 83# long grain",
    "basisWeightLb": 83,
    "caliperMicrons": 942,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725486,
        "heightMicrons": 1057515
      },
      {
        "widthMicrons": 649630,
        "heightMicrons": 925967
      }
    ],
    "opacity": 0.958,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0236",
    "name": "vellum book wove 88# long grain",
    "basisWeightLb": 88,
    "caliperMicrons": 998,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 739150,
        "heightMicrons": 1043831
      },
      {
        "widthMicrons": 648063,
        "heightMicrons": 923661
      }
    ],
    "opacity": 0.948,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0237",
    "name": "vellum book wove 148# long grain",
    "basisWeightLb": 148,
    "caliperMicrons": 1666,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 750238,
        "heightMicrons": 1032561
      },
      {
        "widthMicrons": 646998,
        "heightMicrons": 919516
      }
    ],
    "opacity": 0.941,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0238",
    "name": "vellum book wove 128# long grain",
    "basisWeightLb": 128,
    "caliperMicrons": 1443,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 728309,
        "heightMicrons": 1037299
      },
      {
        "widthMicrons": 644686,
        "heightMicrons": 917842
      }
    ],
    "opacity": 0.905,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0239",
    "name": "vellum book wove 135# long grain",
    "basisWeightLb": 135,
    "caliperMicrons": 1524,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 735946,
        "heightMicrons": 1063135
      },
      {
        "widthMicrons": 649781,
        "heightMicrons": 917196
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0240",
    "name": "vellum book wove 90# short grain",
    "basisWeightLb": 90,
    "caliperMicrons": 1013,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 753361,
        "heightMicrons": 1060428
      },
      {
        "widthMicrons": 641954,
        "heightMicrons": 928176
      }
    ],
    "opacity": 0.883,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0241",
    "name": "vellum book wove 110# short grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1244,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 756864,
        "heightMicrons": 1024807
      },
      {
        "widthMicrons": 646065,
        "heightMicrons": 929763
      }
    ],
    "opacity": 0.939,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0242",
    "name": "vellum book wove 145# short grain",
    "basisWeightLb": 145,
    "caliperMicrons": 1634,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744289,
        "heightMicrons": 1059285
      },
      {
        "widthMicrons": 641685,
        "heightMicrons": 929870
      }
    ],
    "opacity": 0.964,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0243",
    "name": "vellum book wove 159# short grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1784,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744628,
        "heightMicrons": 1020364
      },
      {
        "widthMicrons": 650595,
        "heightMicrons": 923945
      }
    ],
    "opacity": 0.9,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0244",
    "name": "vellum book wove 159# short grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1793,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 723415,
        "heightMicrons": 1054266
      },
      {
        "widthMicrons": 643346,
        "heightMicrons": 928462
      }
    ],
    "opacity": 0.972,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0245",
    "name": "vellum book wove 173# long grain",
    "basisWeightLb": 173,
    "caliperMicrons": 1947,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 750152,
        "heightMicrons": 1040102
      },
      {
        "widthMicrons": 639370,
        "heightMicrons": 933346
      }
    ],
    "opacity": 0.943,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0246",
    "name": "vellum book wove 163# long grain",
    "basisWeightLb": 163,
    "caliperMicrons": 1838,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 731276,
        "heightMicrons": 1040565
      },
      {
        "widthMicrons": 639458,
        "heightMicrons": 914955
      }
    ],
    "opacity": 0.965,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0247",
    "name": "vellum book wove 166# long grain",
    "basisWeightLb": 166,
    "caliperMicrons": 1869,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 734451,
        "heightMicrons": 1030242
      },
      {
        "widthMicrons": 649446,
        "heightMicrons": 931456
      }
    ],
    "opacity": 0.889,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0248",
    "name": "vellum book wove 165# long grain",
    "basisWeightLb": 165,
    "caliperMicrons": 1857,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 741255,
        "heightMicrons": 1030528
      },
      {
        "widthMicrons": 639346,
        "heightMicrons": 919566
      }
    ],
    "opacity": 0.96,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0249",
    "name": "vellum book wove 139# short grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1560,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 732234,
        "heightMicrons": 1033113
      },
      {
        "widthMicrons": 653229,
        "heightMicrons": 923015
      }
    ],
    "opacity": 0.923,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0250",
    "name": "vellum book wove 144# long grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1619,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 759879,
        "heightMicrons": 1044318
      },
      {
        "widthMicrons": 652284,
        "heightMicrons": 920756
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0251",
    "name": "vellum book wove 63# short grain",
    "basisWeightLb": 63,
    "caliperMicrons": 721,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735459,
        "heightMicrons": 1022088
      },
      {
        "widthMicrons": 652143,
        "heightMicrons": 933344
      }
    ],
    "opacity": 0.932,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0252",
    "name": "vellum book wove 160# short grain",
    "basisWeightLb": 160,
    "caliperMicrons": 1801,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757425,
        "heightMicrons": 1036838
      },
      {
        "widthMicrons": 644645,
        "heightMicrons": 932906
      }
    ],
    "opacity": 0.946,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0253",
    "name": "vellum book wove 92# long grain",
    "basisWeightLb": 92,
    "caliperMicrons": 1036,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758716,
        "heightMicrons": 1057149
      },
      {
        "widthMicrons": 656872,
        "heightMicrons": 928671
      }
    ],
    "opacity": 0.94,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0254",
    "name": "vellum book wove 60# long grain",
    "basisWeightLb": 60,
    "caliperMicrons": 675,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 722976,
        "heightMicrons": 1027911
      },
      {
        "widthMicrons": 640589,
        "heightMicrons": 927705
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0255",
    "name": "vellum book wove 179# short grain",
    "basisWeightLb": 179,
    "caliperMicrons": 2011,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758652,
        "heightMicrons": 1026015
      },
      {
        "widthMicrons": 639004,
        "heightMicrons": 919832
      }
    ],
    "opacity": 0.896,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0256",
    "name": "vellum book wove 68# long grain",
    "basisWeightLb": 68,
    "caliperMicrons": 778,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 740294,
        "heightMicrons": 1065713
      },
      {
        "widthMicrons": 645752,
        "heightMicrons": 930028
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0257",
    "name": "vellum book wove 105# long grain",
    "basisWeightLb": 105,
    "caliperMicrons": 1184,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726196,
        "heightMicrons": 1040990
      },
      {
        "widthMicrons": 639642,
        "heightMicrons": 915846
      }
    ],
    "opacity": 0.946,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0258",
    "name": "vellum book wove 94# long grain",
    "basisWeightLb": 94,
    "caliperMicrons": 1065,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 736308,
        "heightMicrons": 1049611
      },
      {
        "widthMicrons": 641204,
        "heightMicrons": 920455
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0259",
    "name": "vellum book wove 163# short grain",
    "basisWeightLb": 163,
    "caliperMicrons": 1832,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 738452,
        "heightMicrons": 1048829
      },
      {
        "widthMicrons": 639795,
        "heightMicrons": 919983
      }
    ],
    "opacity": 0.891,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0260",
    "name": "vellum book wove 113# long grain",
    "basisWeightLb": 113,
    "caliperMicrons": 1282,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 737725,
        "heightMicrons": 1039282
      },
      {
        "widthMicrons": 640649,
        "heightMicrons": 926632
      }
    ],
    "opacity": 0.902,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0261",
    "name": "vellum book wove 98# short grain",
    "basisWeightLb": 98,
    "caliperMicrons": 1113,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 755494,
        "heightMicrons": 1020948
      },
      {
        "widthMicrons": 654162,
        "heightMicrons": 918222
      }
    ],
    "opacity": 0.943,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0262",
    "name": "vellum book wove 144# long grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1628,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755431,
        "heightMicrons": 1052540
      },
      {
        "widthMicrons": 657495,
        "heightMicrons": 931537
      }
    ],
    "opacity": 0.902,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0263",
    "name": "vellum book wove 111# long grain",
    "basisWeightLb": 111,
    "caliperMicrons": 1246,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 757163,
        "heightMicrons": 1058692
      },
      {
        "widthMicrons": 646315,
        "heightMicrons": 924306
      }
    ],
    "opacity": 0.891,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0264",
    "name": "vellum book wove 67# long grain",
    "basisWeightLb": 67,
    "caliperMicrons": 754,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 740982,
        "heightMicrons": 1021441
      },
      {
        "widthMicrons": 657281,
        "heightMicrons": 923444
      }
    ],
    "opacity": 0.945,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0265",
    "name": "vellum book wove 116# long grain",
    "basisWeightLb": 116,
    "caliperMicrons": 1307,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 741442,
        "heightMicrons": 1064550
      },
      {
        "widthMicrons": 657713,
        "heightMicrons": 915707
      }
    ],
    "opacity": 0.917,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0266",
    "name": "vellum book wove 133# long grain",
    "basisWeightLb": 133,
    "caliperMicrons": 1504,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 733836,
        "heightMicrons": 1042006
      },
      {
        "widthMicrons": 643526,
        "heightMicrons": 917730
      }
    ],
    "opacity": 0.929,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0267",
    "name": "vellum book wove 92# long grain",
    "basisWeightLb": 92,
    "caliperMicrons": 1039,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 747018,
        "heightMicrons": 1039763
      },
      {
        "widthMicrons": 641259,
        "heightMicrons": 928726
      }
    ],
    "opacity": 0.922,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0268",
    "name": "vellum book wove 70# long grain",
    "basisWeightLb": 70,
    "caliperMicrons": 793,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 724446,
        "heightMicrons": 1045179
      },
      {
        "widthMicrons": 651617,
        "heightMicrons": 920389
      }
    ],
    "opacity": 0.938,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0269",
    "name": "vellum book wove 144# long grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1629,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744991,
        "heightMicrons": 1047671
      },
      {
        "widthMicrons": 646934,
        "heightMicrons": 930656
      }
    ],
    "opacity": 0.967,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0270",
    "name": "vellum book wove 165# long grain",
    "basisWeightLb": 165,
    "caliperMicrons": 1854,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726233,
        "heightMicrons": 1064615
      },
      {
        "widthMicrons": 649594,
        "heightMicrons": 924195
      }
    ],
    "opacity": 0.968,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0271",
    "name": "vellum book wove 69# short grain",
    "basisWeightLb": 69,
    "caliperMicrons": 778,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 743012,
        "heightMicrons": 1054317
      },
      {
        "widthMicrons": 647965,
        "heightMicrons": 922071
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0272",
    "name": "vellum book wove 122# long grain",
    "basisWeightLb": 122,
    "caliperMicrons": 1372,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 754088,
        "heightMicrons": 1029154
      },
      {
        "widthMicrons": 653361,
        "heightMicrons": 918130
      }
    ],
    "opacity": 0.942,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0273",
    "name": "vellum book wove 138# long grain",
    "basisWeightLb": 138,
    "caliperMicrons": 1560,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 740288,
        "heightMicrons": 1039806
      },
      {
        "widthMicrons": 648501,
        "heightMicrons": 919368
      }
    ],
    "opacity": 0.914,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0274",
    "name": "vellum book wove 62# short grain",
    "basisWeightLb": 62,
    "caliperMicrons": 703,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 722756,
        "heightMicrons": 1062885
      },
      {
        "widthMicrons": 657390,
        "heightMicrons": 919644
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0275",
    "name": "vellum book wove 148# long grain",
    "basisWeightLb": 148,
    "caliperMicrons": 1673,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 728644,
        "heightMicrons": 1030277
      },
      {
        "widthMicrons": 647706,
        "heightMicrons": 921539
      }
    ],
    "opacity": 0.905,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0276",
    "name": "vellum book wove 69# long grain",
    "basisWeightLb": 69,
    "caliperMicrons": 787,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 733063,
        "heightMicrons": 1065808
      },
      {
        "widthMicrons": 639051,
        "heightMicrons": 931018
      }
    ],
    "opacity": 0.93,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0277",
    "name": "vellum book wove 110# short grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1235,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757427,
        "heightMicrons": 1035217
      },
      {
        "widthMicrons": 648689,
        "heightMicrons": 921149
      }
    ],
    "opacity": 0.918,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0278",
    "name": "vellum book wove 129# short grain",
    "basisWeightLb": 129,
    "caliperMicrons": 1450,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751290,
        "heightMicrons": 1026621
      },
      {
        "widthMicrons": 651853,
        "heightMicrons": 924752
      }
    ],
    "opacity": 0.949,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0279",
    "name": "vellum book wove 138# short grain",
    "basisWeightLb": 138,
    "caliperMicrons": 1560,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754405,
        "heightMicrons": 1038617
      },
      {
        "widthMicrons": 645431,
        "heightMicrons": 923282
      }
    ],
    "opacity": 0.893,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0280",
    "name": "vellum book wove 62# long grain",
    "basisWeightLb": 62,
    "caliperMicrons": 701,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 759813,
        "heightMicrons": 1050216
      },
      {
        "widthMicrons": 642572,
        "heightMicrons": 919851
      }
    ],
    "opacity": 0.92,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0281",
    "name": "vellum book wove 118# long grain",
    "basisWeightLb": 118,
    "caliperMicrons": 1323,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 740859,
        "heightMicrons": 1055217
      },
      {
        "widthMicrons": 645813,
        "heightMicrons": 916419
      }
    ],
    "opacity": 0.941,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0282",
    "name": "vellum book wove 91# long grain",
    "basisWeightLb": 91,
    "caliperMicrons": 1025,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 742527,
        "heightMicrons": 1055745
      },
      {
        "widthMicrons": 641057,
        "heightMicrons": 923013
      }
    ],
    "opacity": 0.883,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0283",
    "name": "vellum book wove 170# short grain",
    "basisWeightLb": 170,
    "caliperMicrons": 1914,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 745566,
        "heightMicrons": 1028960
      },
      {
        "widthMicrons": 640059,
        "heightMicrons": 920348
      }
    ],
    "opacity": 0.942,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0284",
    "name": "vellum book wove 75# short grain",
    "basisWeightLb": 75,
    "caliperMicrons": 853,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758062,
        "heightMicrons": 1056785
      },
      {
        "widthMicrons": 647588,
        "heightMicrons": 926559
      }
    ],
    "opacity": 0.884,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0285",
    "name": "vellum book wove 110# long grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1244,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749647,
        "heightMicrons": 1044428
      },
      {
        "widthMicrons": 649620,
        "heightMicrons": 927574
      }
    ],
    "opacity": 0.937,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0286",
    "name": "vellum book wove 111# short grain",
    "basisWeightLb": 111,
    "caliperMicrons": 1250,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 749308,
        "heightMicrons": 1037643
      },
      {
        "widthMicrons": 649248,
        "heightMicrons": 931637
      }
    ],
    "opacity": 0.899,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0287",
    "name": "vellum book wove 116# long grain",
    "basisWeightLb": 116,
    "caliperMicrons": 1310,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 753872,
        "heightMicrons": 1061705
      },
      {
        "widthMicrons": 646052,
        "heightMicrons": 920993
      }
    ],
    "opacity": 0.96,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0288",
    "name": "vellum book wove 160# long grain",
    "basisWeightLb": 160,
    "caliperMicrons": 1803,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 732914,
        "heightMicrons": 1029849
      },
      {
        "widthMicrons": 656663,
        "heightMicrons": 932558
      }
    ],
    "opacity": 0.922,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0289",
    "name": "vellum book wove 63# long grain",
    "basisWeightLb": 63,
    "caliperMicrons": 723,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 741733,
        "heightMicrons": 1030355
      },
      {
        "widthMicrons": 652564,
        "heightMicrons": 932724
      }
    ],
    "opacity": 0.898,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0290",
    "name": "vellum book wove 168# short grain",
    "basisWeightLb": 168,
    "caliperMicrons": 1887,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757570,
        "heightMicrons": 1053983
      },
      {
        "widthMicrons": 647660,
        "heightMicrons": 919862
      }
    ],
    "opacity": 0.969,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0291",
    "name": "vellum book wove 114# long grain",
    "basisWeightLb": 114,
    "caliperMicrons": 1293,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 727277,
        "heightMicrons": 1038496
      },
      {
        "widthMicrons": 644298,
        "heightMicrons": 922677
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0292",
    "name": "vellum book wove 131# long grain",
    "basisWeightLb": 131,
    "caliperMicrons": 1475,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758839,
        "heightMicrons": 1060411
      },
      {
        "widthMicrons": 641217,
        "heightMicrons": 924942
      }
    ],
    "opacity": 0.923,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0293",
    "name": "vellum book wove 136# short grain",
    "basisWeightLb": 136,
    "caliperMicrons": 1530,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 745942,
        "heightMicrons": 1058751
      },
      {
        "widthMicrons": 655401,
        "heightMicrons": 919638
      }
    ],
    "opacity": 0.894,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0294",
    "name": "vellum book wove 174# long grain",
    "basisWeightLb": 174,
    "caliperMicrons": 1951,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745356,
        "heightMicrons": 1049194
      },
      {
        "widthMicrons": 656887,
        "heightMicrons": 923257
      }
    ],
    "opacity": 0.895,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0295",
    "name": "vellum book wove 135# long grain",
    "basisWeightLb": 135,
    "caliperMicrons": 1529,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 738854,
        "heightMicrons": 1036550
      },
      {
        "widthMicrons": 648285,
        "heightMicrons": 926917
      }
    ],
    "opacity": 0.881,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0296",
    "name": "vellum book wove 76# short grain",
    "basisWeightLb": 76,
    "caliperMicrons": 866,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 740729,
        "heightMicrons": 1046164
      },
      {
        "widthMicrons": 650254,
        "heightMicrons": 926017
      }
    ],
    "opacity": 0.893,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0297",
    "name": "vellum book wove 171# short grain",
    "basisWeightLb": 171,
    "caliperMicrons": 1918,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 752254,
        "heightMicrons": 1049619
      },
      {
        "widthMicrons": 639126,
        "heightMicrons": 930488
      }
    ],
    "opacity": 0.948,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0298",
    "name": "vellum book wove 138# long grain",
    "basisWeightLb": 138,
    "caliperMicrons": 1549,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 731042,
        "heightMicrons": 1062404
      },
      {
        "widthMicrons": 645969,
        "heightMicrons": 920345
      }
    ],
    "opacity": 0.954,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0299",
    "name": "vellum book wove 76# long grain",
    "basisWeightLb": 76,
    "caliperMicrons": 869,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 729126,
        "heightMicrons": 1037974
      },
      {
        "widthMicrons": 640532,
        "heightMicrons": 921565
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0300",
    "name": "vellum book wove 145# long grain",
    "basisWeightLb": 145,
    "caliperMicrons": 1642,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 747214,
        "heightMicrons": 1062217
      },
      {
        "widthMicrons": 657713,
        "heightMicrons": 925381
      }
    ],
    "opacity": 0.973,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0301",
    "name": "vellum book wove 132# long grain",
    "basisWeightLb": 132,
    "caliperMicrons": 1480,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 743423,
        "heightMicrons": 1044227
      },
      {
        "widthMicrons": 650149,
        "heightMicrons": 914658
      }
    ],
    "opacity": 0.954,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0302",
    "name": "vellum book wove 73# short grain",
    "basisWeightLb": 73,
    "caliperMicrons": 821,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 756868,
        "heightMicrons": 1059181
      },
      {
        "widthMicrons": 638520,
        "heightMicrons": 933705
      }
    ],
    "opacity": 0.951,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0303",
    "name": "vellum book wove 89# short grain",
    "basisWeightLb": 89,
    "caliperMicrons": 998,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757766,
        "heightMicrons": 1055710
      },
      {
        "widthMicrons": 640186,
        "heightMicrons": 920483
      }
    ],
    "opacity": 0.923,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0304",
    "name": "vellum book wove 167# short grain",
    "basisWeightLb": 167,
    "caliperMicrons": 1871,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 747636,
        "heightMicrons": 1047220
      },
      {
        "widthMicrons": 655009,
        "heightMicrons": 923489
      }
    ],
    "opacity": 0.951,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0305",
    "name": "vellum book wove 121# short grain",
    "basisWeightLb": 121,
    "caliperMicrons": 1369,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741514,
        "heightMicrons": 1057489
      },
      {
        "widthMicrons": 639113,
        "heightMicrons": 922892
      }
    ],
    "opacity": 0.913,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0306",
    "name": "vellum book wove 163# long grain",
    "basisWeightLb": 163,
    "caliperMicrons": 1843,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 732697,
        "heightMicrons": 1047739
      },
      {
        "widthMicrons": 643550,
        "heightMicrons": 929472
      }
    ],
    "opacity": 0.967,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0307",
    "name": "vellum book wove 93# short grain",
    "basisWeightLb": 93,
    "caliperMicrons": 1048,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757194,
        "heightMicrons": 1051011
      },
      {
        "widthMicrons": 648760,
        "heightMicrons": 914598
      }
    ],
    "opacity": 0.886,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0308",
    "name": "vellum book wove 143# long grain",
    "basisWeightLb": 143,
    "caliperMicrons": 1607,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726731,
        "heightMicrons": 1029764
      },
      {
        "widthMicrons": 643608,
        "heightMicrons": 932257
      }
    ],
    "opacity": 0.908,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0309",
    "name": "vellum book wove 160# short grain",
    "basisWeightLb": 160,
    "caliperMicrons": 1807,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 736027,
        "heightMicrons": 1024563
      },
      {
        "widthMicrons": 652182,
        "heightMicrons": 914894
      }
    ],
    "opacity": 0.932,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0310",
    "name": "vellum book wove 98# long grain",
    "basisWeightLb": 98,
    "caliperMicrons": 1104,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 756796,
        "heightMicrons": 1053968
      },
      {
        "widthMicrons": 645062,
        "heightMicrons": 928172
      }
    ],
    "opacity": 0.942,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0311",
    "name": "vellum book wove 75# long grain",
    "basisWeightLb": 75,
    "caliperMicrons": 843,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 752007,
        "heightMicrons": 1047406
      },
      {
        "widthMicrons": 641300,
        "heightMicrons": 916374
      }
    ],
    "opacity": 0.927,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0312",
    "name": "vellum book wove 148# short grain",
    "basisWeightLb": 148,
    "caliperMicrons": 1673,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 736311,
        "heightMicrons": 1056843
      },
      {
        "widthMicrons": 652809,
        "heightMicrons": 925140
      }
    ],
    "opacity": 0.881,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0313",
    "name": "vellum book wove 177# long grain",
    "basisWeightLb": 177,
    "caliperMicrons": 1995,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 751693,
        "heightMicrons": 1022454
      },
      {
        "widthMicrons": 657297,
        "heightMicrons": 931932
      }
    ],
    "opacity": 0.888,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0314",
    "name": "vellum book wove 129# long grain",
    "basisWeightLb": 129,
    "caliperMicrons": 1451,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 729122,
        "heightMicrons": 1055680
      },
      {
        "widthMicrons": 644347,
        "heightMicrons": 931516
      }
    ],
    "opacity": 0.916,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0315",
    "name": "vellum book wove 177# long grain",
    "basisWeightLb": 177,
    "caliperMicrons": 1995,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749525,
        "heightMicrons": 1030430
      },
      {
        "widthMicrons": 651144,
        "heightMicrons": 920144
      }
    ],
    "opacity": 0.951,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0316",
    "name": "vellum book wove 94# short grain",
    "basisWeightLb": 94,
    "caliperMicrons": 1062,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 722833,
        "heightMicrons": 1051494
      },
      {
        "widthMicrons": 649507,
        "heightMicrons": 920070
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0317",
    "name": "vellum book wove 99# short grain",
    "basisWeightLb": 99,
    "caliperMicrons": 1113,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 759849,
        "heightMicrons": 1031827
      },
      {
        "widthMicrons": 642902,
        "heightMicrons": 922135
      }
    ],
    "opacity": 0.918,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0318",
    "name": "vellum book wove 61# short grain",
    "basisWeightLb": 61,
    "caliperMicrons": 697,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 750479,
        "heightMicrons": 1064367
      },
      {
        "widthMicrons": 654037,
        "heightMicrons": 916091
      }
    ],
    "opacity": 0.904,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0319",
    "name": "vellum book wove 97# long grain",
    "basisWeightLb": 97,
    "caliperMicrons": 1097,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 739080,
        "heightMicrons": 1069261
      },
      {
        "widthMicrons": 646351,
        "heightMicrons": 918266
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0320",
    "name": "vellum book wove 170# short grain",
    "basisWeightLb": 170,
    "caliperMicrons": 1911,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735727,
        "heightMicrons": 1038438
      },
      {
        "widthMicrons": 648895,
        "heightMicrons": 931792
      }
    ],
    "opacity": 0.953,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0321",
    "name": "vellum book wove 60# short grain",
    "basisWeightLb": 60,
    "caliperMicrons": 681,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735126,
        "heightMicrons": 1033801
      },
      {
        "widthMicrons": 654652,
        "heightMicrons": 931548
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0322",
    "name": "vellum book wove 96# short grain",
    "basisWeightLb": 96,
    "caliperMicrons": 1077,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 723891,
        "heightMicrons": 1048336
      },
      {
        "widthMicrons": 645392,
        "heightMicrons": 929341
      }
    ],
    "opacity": 0.963,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0323",
    "name": "vellum book wove 109# short grain",
    "basisWeightLb": 109,
    "caliperMicrons": 1225,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 755398,
        "heightMicrons": 1028996
      },
      {
        "widthMicrons": 642291,
        "heightMicrons": 919775
      }
    ],
    "opacity": 0.973,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0324",
    "name": "vellum book wove 140# short grain",
    "basisWeightLb": 140,
    "caliperMicrons": 1581,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 749845,
        "heightMicrons": 1054408
      },
      {
        "widthMicrons": 640227,
        "heightMicrons": 928199
      }
    ],
    "opacity": 0.974,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0325",
    "name": "vellum book wove 99# long grain",
    "basisWeightLb": 99,
    "caliperMicrons": 1115,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758641,
        "heightMicrons": 1060970
      },
      {
        "widthMicrons": 657434,
        "heightMicrons": 922457
      }
    ],
    "opacity": 0.922,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0326",
    "name": "vellum book wove 176# short grain",
    "basisWeightLb": 176,
    "caliperMicrons": 1975,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 746802,
        "heightMicrons": 1030770
      },
      {
        "widthMicrons": 640933,
        "heightMicrons": 930959
      }
    ],
    "opacity": 0.885,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0327",
    "name": "vellum book wove 166# short grain",
    "basisWeightLb": 166,
    "caliperMicrons": 1860,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 731352,
        "heightMicrons": 1064422
      },
      {
        "widthMicrons": 647703,
        "heightMicrons": 932918
      }
    ],
    "opacity": 0.89,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0328",
    "name": "vellum book wove 88# short grain",
    "basisWeightLb": 88,
    "caliperMicrons": 992,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757661,
        "heightMicrons": 1036478
      },
      {
        "widthMicrons": 654248,
        "heightMicrons": 924194
      }
    ],
    "opacity": 0.98,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0329",
    "name": "vellum book wove 154# short grain",
    "basisWeightLb": 154,
    "caliperMicrons": 1732,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 748598,
        "heightMicrons": 1054786
      },
      {
        "widthMicrons": 650109,
        "heightMicrons": 921377
      }
    ],
    "opacity": 0.919,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0330",
    "name": "vellum book wove 86# short grain",
    "basisWeightLb": 86,
    "caliperMicrons": 966,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 739682,
        "heightMicrons": 1038232
      },
      {
        "widthMicrons": 645879,
        "heightMicrons": 915632
      }
    ],
    "opacity": 0.975,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0331",
    "name": "vellum book wove 117# short grain",
    "basisWeightLb": 117,
    "caliperMicrons": 1314,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 738972,
        "heightMicrons": 1026151
      },
      {
        "widthMicrons": 638937,
        "heightMicrons": 917824
      }
    ],
    "opacity": 0.951,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0332",
    "name": "vellum book wove 134# short grain",
    "basisWeightLb": 134,
    "caliperMicrons": 1511,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 750336,
        "heightMicrons": 1022561
      },
      {
        "widthMicrons": 647002,
        "heightMicrons": 915896
      }
    ],
    "opacity": 0.947,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0333",
    "name": "vellum book wove 160# long grain",
    "basisWeightLb": 160,
    "caliperMicrons": 1806,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 732291,
        "heightMicrons": 1020241
      },
      {
        "widthMicrons": 645398,
        "heightMicrons": 921962
      }
    ],
    "opacity": 0.904,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0334",
    "name": "vellum book wove 84# short grain",
    "basisWeightLb": 84,
    "caliperMicrons": 946,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 723529,
        "heightMicrons": 1029982
      },
      {
        "widthMicrons": 652459,
        "heightMicrons": 929932
      }
    ],
    "opacity": 0.935,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0335",
    "name": "vellum book wove 85# long grain",
    "basisWeightLb": 85,
    "caliperMicrons": 962,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 757977,
        "heightMicrons": 1042409
      },
      {
        "widthMicrons": 643031,
        "heightMicrons": 926912
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0336",
    "name": "vellum book wove 133# short grain",
    "basisWeightLb": 133,
    "caliperMicrons": 1497,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 725771,
        "heightMicrons": 1036000
      },
      {
        "widthMicrons": 650559,
        "heightMicrons": 927779
      }
    ],
    "opacity": 0.951,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0337",
    "name": "vellum book wove 151# short grain",
    "basisWeightLb": 151,
    "caliperMicrons": 1708,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 723927,
        "heightMicrons": 1056488
      },
      {
        "widthMicrons": 641287,
        "heightMicrons": 929520
      }
    ],
    "opacity": 0.949,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0338",
    "name": "vellum book wove 112# long grain",
    "basisWeightLb": 112,
    "caliperMicrons": 1256,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 748920,
        "heightMicrons": 1034460
      },
      {
        "widthMicrons": 648732,
        "heightMicrons": 923639
      }
    ],
    "opacity": 0.924,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0339",
    "name": "vellum book wove 162# short grain",
    "basisWeightLb": 162,
    "caliperMicrons": 1830,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 723262,
        "heightMicrons": 1024955
      },
      {
        "widthMicrons": 649601,
        "heightMicrons": 930694
      }
    ],
    "opacity": 0.973,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0340",
    "name": "vellum book wove 148# short grain",
    "basisWeightLb": 148,
    "caliperMicrons": 1662,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735788,
        "heightMicrons": 1027707
      },
      {
        "widthMicrons": 649007,
        "heightMicrons": 917258
      }
    ],
    "opacity": 0.892,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0341",
    "name": "vellum book wove 95# long grain",
    "basisWeightLb": 95,
    "caliperMicrons": 1069,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749382,
        "heightMicrons": 1053174
      },
      {
        "widthMicrons": 655077,
        "heightMicrons": 921429
      }
    ],
    "opacity": 0.94,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0342",
    "name": "vellum book wove 157# short grain",
    "basisWeightLb": 157,
    "caliperMicrons": 1762,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758089,
        "heightMicrons": 1028979
      },
      {
        "widthMicrons": 655216,
        "heightMicrons": 922479
      }
    ],
    "opacity": 0.96,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0343",
    "name": "vellum book wove 174# short grain",
    "basisWeightLb": 174,
    "caliperMicrons": 1952,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 731770,
        "heightMicrons": 1046989
      },
      {
        "widthMicrons": 655543,
        "heightMicrons": 932573
      }
    ],
    "opacity": 0.94,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0344",
    "name": "vellum book wove 164# short grain",
    "basisWeightLb": 164,
    "caliperMicrons": 1849,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 729132,
        "heightMicrons": 1021653
      },
      {
        "widthMicrons": 649802,
        "heightMicrons": 931108
      }
    ],
    "opacity": 0.9,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0345",
    "name": "vellum book wove 77# long grain",
    "basisWeightLb": 77,
    "caliperMicrons": 878,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 740368,
        "heightMicrons": 1030295
      },
      {
        "widthMicrons": 643842,
        "heightMicrons": 923644
      }
    ],
    "opacity": 0.933,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0346",
    "name": "vellum book wove 89# short grain",
    "basisWeightLb": 89,
    "caliperMicrons": 1006,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754576,
        "heightMicrons": 1057358
      },
      {
        "widthMicrons": 649525,
        "heightMicrons": 924243
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0347",
    "name": "vellum book wove 113# short grain",
    "basisWeightLb": 113,
    "caliperMicrons": 1281,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 722900,
        "heightMicrons": 1025526
      },
      {
        "widthMicrons": 652908,
        "heightMicrons": 931970
      }
    ],
    "opacity": 0.938,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0348",
    "name": "vellum book wove 170# short grain",
    "basisWeightLb": 170,
    "caliperMicrons": 1907,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735888,
        "heightMicrons": 1025855
      },
      {
        "widthMicrons": 647670,
        "heightMicrons": 927300
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0349",
    "name": "vellum book wove 159# long grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1784,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 754939,
        "heightMicrons": 1051449
      },
      {
        "widthMicrons": 651754,
        "heightMicrons": 922692
      }
    ],
    "opacity": 0.968,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0350",
    "name": "vellum book wove 87# long grain",
    "basisWeightLb": 87,
    "caliperMicrons": 987,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 759689,
        "heightMicrons": 1060455
      },
      {
        "widthMicrons": 652896,
        "heightMicrons": 923611
      }
    ],
    "opacity": 0.92,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0351",
    "name": "vellum book wove 114# short grain",
    "basisWeightLb": 114,
    "caliperMicrons": 1291,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735749,
        "heightMicrons": 1049558
      },
      {
        "widthMicrons": 656950,
        "heightMicrons": 926780
      }
    ],
    "opacity": 0.918,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0352",
    "name": "vellum book wove 163# long grain",
    "basisWeightLb": 163,
    "caliperMicrons": 1837,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 737350,
        "heightMicrons": 1055599
      },
      {
        "widthMicrons": 643995,
        "heightMicrons": 920975
      }
    ],
    "opacity": 0.904,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0353",
    "name": "vellum book wove 159# short grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1786,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 726123,
        "heightMicrons": 1020274
      },
      {
        "widthMicrons": 650984,
        "heightMicrons": 924023
      }
    ],
    "opacity": 0.935,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0354",
    "name": "vellum book wove 167# short grain",
    "basisWeightLb": 167,
    "caliperMicrons": 1887,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 742861,
        "heightMicrons": 1043672
      },
      {
        "widthMicrons": 638756,
        "heightMicrons": 918720
      }
    ],
    "opacity": 0.974,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0355",
    "name": "vellum book wove 88# short grain",
    "basisWeightLb": 88,
    "caliperMicrons": 996,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 738812,
        "heightMicrons": 1043740
      },
      {
        "widthMicrons": 639517,
        "heightMicrons": 931118
      }
    ],
    "opacity": 0.952,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0356",
    "name": "vellum book wove 171# short grain",
    "basisWeightLb": 171,
    "caliperMicrons": 1922,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 724027,
        "heightMicrons": 1022495
      },
      {
        "widthMicrons": 638801,
        "heightMicrons": 924891
      }
    ],
    "opacity": 0.969,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0357",
    "name": "vellum book wove 131# short grain",
    "basisWeightLb": 131,
    "caliperMicrons": 1473,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 745622,
        "heightMicrons": 1039696
      },
      {
        "widthMicrons": 646337,
        "heightMicrons": 918527
      }
    ],
    "opacity": 0.898,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0358",
    "name": "vellum book wove 167# short grain",
    "basisWeightLb": 167,
    "caliperMicrons": 1873,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735944,
        "heightMicrons": 1065220
      },
      {
        "widthMicrons": 644434,
        "heightMicrons": 930832
      }
    ],
    "opacity": 0.935,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0359",
    "name": "vellum book wove 162# long grain",
    "basisWeightLb": 162,
    "caliperMicrons": 1830,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 759881,
        "heightMicrons": 1029085
      },
      {
        "widthMicrons": 648209,
        "heightMicrons": 923622
      }
    ],
    "opacity": 0.937,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0360",
    "name": "vellum book wove 96# long grain",
    "basisWeightLb": 96,
    "caliperMicrons": 1089,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 734811,
        "heightMicrons": 1051410
      },
      {
        "widthMicrons": 651082,
        "heightMicrons": 932560
      }
    ],
    "opacity": 0.933,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0361",
    "name": "vellum book wove 104# short grain",
    "basisWeightLb": 104,
    "caliperMicrons": 1178,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 743588,
        "heightMicrons": 1032780
      },
      {
        "widthMicrons": 652492,
        "heightMicrons": 916896
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0362",
    "name": "vellum book wove 159# short grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1783,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 752994,
        "heightMicrons": 1067993
      },
      {
        "widthMicrons": 651970,
        "heightMicrons": 914567
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0363",
    "name": "vellum book wove 73# long grain",
    "basisWeightLb": 73,
    "caliperMicrons": 824,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 735763,
        "heightMicrons": 1059392
      },
      {
        "widthMicrons": 639465,
        "heightMicrons": 919212
      }
    ],
    "opacity": 0.924,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0364",
    "name": "vellum book wove 144# long grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1616,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 746204,
        "heightMicrons": 1067310
      },
      {
        "widthMicrons": 652716,
        "heightMicrons": 914938
      }
    ],
    "opacity": 0.914,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0365",
    "name": "vellum book wove 73# short grain",
    "basisWeightLb": 73,
    "caliperMicrons": 831,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 739582,
        "heightMicrons": 1039834
      },
      {
        "widthMicrons": 644710,
        "heightMicrons": 917651
      }
    ],
    "opacity": 0.91,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0366",
    "name": "vellum book wove 141# long grain",
    "basisWeightLb": 141,
    "caliperMicrons": 1592,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 724402,
        "heightMicrons": 1036636
      },
      {
        "widthMicrons": 645214,
        "heightMicrons": 914863
      }
    ],
    "opacity": 0.942,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0367",
    "name": "vellum book wove 97# short grain",
    "basisWeightLb": 97,
    "caliperMicrons": 1095,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 724284,
        "heightMicrons": 1020507
      },
      {
        "widthMicrons": 639367,
        "heightMicrons": 927497
      }
    ],
    "opacity": 0.91,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0368",
    "name": "vellum book wove 164# short grain",
    "basisWeightLb": 164,
    "caliperMicrons": 1855,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741960,
        "heightMicrons": 1067961
      },
      {
        "widthMicrons": 653655,
        "heightMicrons": 929139
      }
    ],
    "opacity": 0.899,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0369",
    "name": "vellum book wove 172# long grain",
    "basisWeightLb": 172,
    "caliperMicrons": 1928,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726713,
        "heightMicrons": 1055980
      },
      {
        "widthMicrons": 649444,
        "heightMicrons": 915584
      }
    ],
    "opacity": 0.963,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0370",
    "name": "vellum book wove 83# long grain",
    "basisWeightLb": 83,
    "caliperMicrons": 947,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 721244,
        "heightMicrons": 1038810
      },
      {
        "widthMicrons": 645227,
        "heightMicrons": 932939
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0371",
    "name": "vellum book wove 117# short grain",
    "basisWeightLb": 117,
    "caliperMicrons": 1328,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 745545,
        "heightMicrons": 1040750
      },
      {
        "widthMicrons": 653067,
        "heightMicrons": 922335
      }
    ],
    "opacity": 0.929,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0372",
    "name": "vellum book wove 150# short grain",
    "basisWeightLb": 150,
    "caliperMicrons": 1695,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 749907,
        "heightMicrons": 1020962
      },
      {
        "widthMicrons": 652737,
        "heightMicrons": 919290
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0373",
    "name": "vellum book wove 79# short grain",
    "basisWeightLb": 79,
    "caliperMicrons": 897,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 748517,
        "heightMicrons": 1047890
      },
      {
        "widthMicrons": 651341,
        "heightMicrons": 925661
      }
    ],
    "opacity": 0.974,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0374",
    "name": "vellum book wove 125# short grain",
    "basisWeightLb": 125,
    "caliperMicrons": 1417,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 728800,
        "heightMicrons": 1053056
      },
      {
        "widthMicrons": 648111,
        "heightMicrons": 918250
      }
    ],
    "opacity": 0.887,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0375",
    "name": "vellum book wove 146# long grain",
    "basisWeightLb": 146,
    "caliperMicrons": 1650,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 722558,
        "heightMicrons": 1029715
      },
      {
        "widthMicrons": 643574,
        "heightMicrons": 922630
      }
    ],
    "opacity": 0.961,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0376",
    "name": "vellum book wove 112# long grain",
    "basisWeightLb": 112,
    "caliperMicrons": 1266,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 723284,
        "heightMicrons": 1034981
      },
      {
        "widthMicrons": 638713,
        "heightMicrons": 928128
      }
    ],
    "opacity": 0.942,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0377",
    "name": "vellum book wove 115# short grain",
    "basisWeightLb": 115,
    "caliperMicrons": 1299,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 740105,
        "heightMicrons": 1061367
      },
      {
        "widthMicrons": 655585,
        "heightMicrons": 932909
      }
    ],
    "opacity": 0.947,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0378",
    "name": "vellum book wove 174# short grain",
    "basisWeightLb": 174,
    "caliperMicrons": 1965,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 737561,
        "heightMicrons": 1034129
      },
      {
        "widthMicrons": 651673,
        "heightMicrons": 927680
      }
    ],
    "opacity": 0.968,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0379",
    "name": "vellum book wove 132# long grain",
    "basisWeightLb": 132,
    "caliperMicrons": 1487,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 720694,
        "heightMicrons": 1041876
      },
      {
        "widthMicrons": 656471,
        "heightMicrons": 918792
      }
    ],
    "opacity": 0.954,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0380",
    "name": "vellum book wove 155# long grain",
    "basisWeightLb": 155,
    "caliperMicrons": 1751,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755777,
        "heightMicrons": 1029600
      },
      {
        "widthMicrons": 651508,
        "heightMicrons": 928166
      }
    ],
    "opacity": 0.911,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0381",
    "name": "vellum book wove 157# long grain",
    "basisWeightLb": 157,
    "caliperMicrons": 1774,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745544,
        "heightMicrons": 1055595
      },
      {
        "widthMicrons": 647882,
        "heightMicrons": 928087
      }
    ],
    "opacity": 0.894,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0382",
    "name": "vellum book wove 117# short grain",
    "basisWeightLb": 117,
    "caliperMicrons": 1315,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 745399,
        "heightMicrons": 1050304
      },
      {
        "widthMicrons": 657881,
        "heightMicrons": 933476
      }
    ],
    "opacity": 0.959,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0383",
    "name": "vellum book wove 80# short grain",
    "basisWeightLb": 80,
    "caliperMicrons": 906,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 749388,
        "heightMicrons": 1028234
      },
      {
        "widthMicrons": 651501,
        "heightMicrons": 926766
      }
    ],
    "opacity": 0.918,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0384",
    "name": "vellum book wove 75# short grain",
    "basisWeightLb": 75,
    "caliperMicrons": 849,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 749536,
        "heightMicrons": 1043239
      },
      {
        "widthMicrons": 645377,
        "heightMicrons": 916194
      }
    ],
    "opacity": 0.937,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0385",
    "name": "vellum book wove 149# long grain",
    "basisWeightLb": 149,
    "caliperMicrons": 1673,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 747889,
        "heightMicrons": 1038283
      },
      {
        "widthMicrons": 644088,
        "heightMicrons": 932233
      }
    ],
    "opacity": 0.916,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0386",
    "name": "vellum book wove 95# long grain",
    "basisWeightLb": 95,
    "caliperMicrons": 1079,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 736748,
        "heightMicrons": 1064441
      },
      {
        "widthMicrons": 638882,
        "heightMicrons": 932274
      }
    ],
    "opacity": 0.944,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0387",
    "name": "vellum book wove 126# short grain",
    "basisWeightLb": 126,
    "caliperMicrons": 1426,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 740639,
        "heightMicrons": 1052649
      },
      {
        "widthMicrons": 655622,
        "heightMicrons": 916558
      }
    ],
    "opacity": 0.924,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0388",
    "name": "vellum book wove 99# long grain",
    "basisWeightLb": 99,
    "caliperMicrons": 1113,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 746566,
        "heightMicrons": 1065269
      },
      {
        "widthMicrons": 646288,
        "heightMicrons": 925659
      }
    ],
    "opacity": 0.97,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0389",
    "name": "vellum book wove 178# short grain",
    "basisWeightLb": 178,
    "caliperMicrons": 2006,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 737215,
        "heightMicrons": 1047010
      },
      {
        "widthMicrons": 638510,
        "heightMicrons": 916376
      }
    ],
    "opacity": 0.979,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0390",
    "name": "vellum book wove 139# long grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1573,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 722383,
        "heightMicrons": 1045965
      },
      {
        "widthMicrons": 653459,
        "heightMicrons": 916058
      }
    ],
    "opacity": 0.893,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0391",
    "name": "vellum book wove 115# short grain",
    "basisWeightLb": 115,
    "caliperMicrons": 1289,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735001,
        "heightMicrons": 1056678
      },
      {
        "widthMicrons": 646519,
        "heightMicrons": 917779
      }
    ],
    "opacity": 0.944,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0392",
    "name": "vellum book wove 98# short grain",
    "basisWeightLb": 98,
    "caliperMicrons": 1111,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 726069,
        "heightMicrons": 1035021
      },
      {
        "widthMicrons": 639676,
        "heightMicrons": 916878
      }
    ],
    "opacity": 0.908,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0393",
    "name": "vellum book wove 153# short grain",
    "basisWeightLb": 153,
    "caliperMicrons": 1715,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751084,
        "heightMicrons": 1026195
      },
      {
        "widthMicrons": 655447,
        "heightMicrons": 920986
      }
    ],
    "opacity": 0.939,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0394",
    "name": "vellum book wove 85# short grain",
    "basisWeightLb": 85,
    "caliperMicrons": 958,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758892,
        "heightMicrons": 1046481
      },
      {
        "widthMicrons": 639390,
        "heightMicrons": 930457
      }
    ],
    "opacity": 0.908,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0395",
    "name": "vellum book wove 139# long grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1558,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 730503,
        "heightMicrons": 1068134
      },
      {
        "widthMicrons": 644685,
        "heightMicrons": 932419
      }
    ],
    "opacity": 0.917,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0396",
    "name": "vellum book wove 80# short grain",
    "basisWeightLb": 80,
    "caliperMicrons": 913,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754452,
        "heightMicrons": 1051241
      },
      {
        "widthMicrons": 650070,
        "heightMicrons": 929338
      }
    ],
    "opacity": 0.973,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0397",
    "name": "vellum book wove 140# short grain",
    "basisWeightLb": 140,
    "caliperMicrons": 1579,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 731429,
        "heightMicrons": 1069582
      },
      {
        "widthMicrons": 642461,
        "heightMicrons": 920644
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0398",
    "name": "vellum book wove 85# short grain",
    "basisWeightLb": 85,
    "caliperMicrons": 961,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 745478,
        "heightMicrons": 1053540
      },
      {
        "widthMicrons": 655779,
        "heightMicrons": 920086
      }
    ],
    "opacity": 0.952,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0399",
    "name": "vellum book wove 157# short grain",
    "basisWeightLb": 157,
    "caliperMicrons": 1762,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 750957,
        "heightMicrons": 1022387
      },
      {
        "widthMicrons": 642032,
        "heightMicrons": 923587
      }
    ],
    "opacity": 0.972,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0400",
    "name": "vellum book wove 172# long grain",
    "basisWeightLb": 172,
    "caliperMicrons": 1937,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 757401,
        "heightMicrons": 1061825
      },
      {
        "widthMicrons": 643458,
        "heightMicrons": 924090
      }
    ],
    "opacity": 0.931,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0401",
    "name": "vellum book wove 124# short grain",
    "basisWeightLb": 124,
    "caliperMicrons": 1391,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 740201,
        "heightMicrons": 1064002
      },
      {
        "widthMicrons": 644381,
        "heightMicrons": 924136
      }
    ],
    "opacity": 0.892,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0402",
    "name": "vellum book wove 157# long grain",
    "basisWeightLb": 157,
    "caliperMicrons": 1774,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 743959,
        "heightMicrons": 1049093
      },
      {
        "widthMicrons": 650793,
        "heightMicrons": 921332
      }
    ],
    "opacity": 0.975,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0403",
    "name": "vellum book wove 140# short grain",
    "basisWeightLb": 140,
    "caliperMicrons": 1575,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 725323,
        "heightMicrons": 1035042
      },
      {
        "widthMicrons": 641897,
        "heightMicrons": 930480
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0404",
    "name": "vellum book wove 81# short grain",
    "basisWeightLb": 81,
    "caliperMicrons": 908,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 755954,
        "heightMicrons": 1042143
      },
      {
        "widthMicrons": 657535,
        "heightMicrons": 916846
      }
    ],
    "opacity": 0.953,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0405",
    "name": "vellum book wove 100# long grain",
    "basisWeightLb": 100,
    "caliperMicrons": 1132,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 747346,
        "heightMicrons": 1055555
      },
      {
        "widthMicrons": 644727,
        "heightMicrons": 924476
      }
    ],
    "opacity": 0.93,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0406",
    "name": "vellum book wove 134# long grain",
    "basisWeightLb": 134,
    "caliperMicrons": 1502,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 734243,
        "heightMicrons": 1057475
      },
      {
        "widthMicrons": 642402,
        "heightMicrons": 928082
      }
    ],
    "opacity": 0.937,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0407",
    "name": "vellum book wove 119# long grain",
    "basisWeightLb": 119,
    "caliperMicrons": 1347,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 736453,
        "heightMicrons": 1027402
      },
      {
        "widthMicrons": 657464,
        "heightMicrons": 915325
      }
    ],
    "opacity": 0.943,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0408",
    "name": "vellum book wove 94# long grain",
    "basisWeightLb": 94,
    "caliperMicrons": 1065,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749091,
        "heightMicrons": 1024291
      },
      {
        "widthMicrons": 643192,
        "heightMicrons": 915855
      }
    ],
    "opacity": 0.926,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0409",
    "name": "vellum book wove 126# short grain",
    "basisWeightLb": 126,
    "caliperMicrons": 1423,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758400,
        "heightMicrons": 1060816
      },
      {
        "widthMicrons": 649769,
        "heightMicrons": 914476
      }
    ],
    "opacity": 0.925,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0410",
    "name": "vellum book wove 149# long grain",
    "basisWeightLb": 149,
    "caliperMicrons": 1671,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726981,
        "heightMicrons": 1059710
      },
      {
        "widthMicrons": 651715,
        "heightMicrons": 925794
      }
    ],
    "opacity": 0.882,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0411",
    "name": "vellum book wove 92# long grain",
    "basisWeightLb": 92,
    "caliperMicrons": 1043,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725346,
        "heightMicrons": 1036343
      },
      {
        "widthMicrons": 654475,
        "heightMicrons": 928602
      }
    ],
    "opacity": 0.921,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0412",
    "name": "vellum book wove 157# long grain",
    "basisWeightLb": 157,
    "caliperMicrons": 1765,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 746504,
        "heightMicrons": 1061853
      },
      {
        "widthMicrons": 657283,
        "heightMicrons": 920523
      }
    ],
    "opacity": 0.944,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0413",
    "name": "vellum book wove 158# short grain",
    "basisWeightLb": 158,
    "caliperMicrons": 1787,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751237,
        "heightMicrons": 1033871
      },
      {
        "widthMicrons": 649617,
        "heightMicrons": 933022
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0414",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 741,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 753325,
        "heightMicrons": 1047460
      },
      {
        "widthMicrons": 657540,
        "heightMicrons": 929898
      }
    ],
    "opacity": 0.927,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0415",
    "name": "vellum book wove 102# short grain",
    "basisWeightLb": 102,
    "caliperMicrons": 1150,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 736370,
        "heightMicrons": 1068338
      },
      {
        "widthMicrons": 644836,
        "heightMicrons": 923572
      }
    ],
    "opacity": 0.895,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0416",
    "name": "vellum book wove 116# long grain",
    "basisWeightLb": 116,
    "caliperMicrons": 1301,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 731187,
        "heightMicrons": 1028608
      },
      {
        "widthMicrons": 651033,
        "heightMicrons": 919294
      }
    ],
    "opacity": 0.975,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0417",
    "name": "vellum book wove 98# long grain",
    "basisWeightLb": 98,
    "caliperMicrons": 1102,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745667,
        "heightMicrons": 1032368
      },
      {
        "widthMicrons": 648861,
        "heightMicrons": 921840
      }
    ],
    "opacity": 0.973,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0418",
    "name": "vellum book wove 109# long grain",
    "basisWeightLb": 109,
    "caliperMicrons": 1235,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 730254,
        "heightMicrons": 1054068
      },
      {
        "widthMicrons": 654625,
        "heightMicrons": 933673
      }
    ],
    "opacity": 0.97,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0419",
    "name": "vellum book wove 92# short grain",
    "basisWeightLb": 92,
    "caliperMicrons": 1044,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 743806,
        "heightMicrons": 1064502
      },
      {
        "widthMicrons": 639764,
        "heightMicrons": 928672
      }
    ],
    "opacity": 0.975,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0420",
    "name": "vellum book wove 101# long grain",
    "basisWeightLb": 101,
    "caliperMicrons": 1134,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758496,
        "heightMicrons": 1023804
      },
      {
        "widthMicrons": 655493,
        "heightMicrons": 916430
      }
    ],
    "opacity": 0.89,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0421",
    "name": "vellum book wove 154# short grain",
    "basisWeightLb": 154,
    "caliperMicrons": 1735,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 747820,
        "heightMicrons": 1026215
      },
      {
        "widthMicrons": 657761,
        "heightMicrons": 916825
      }
    ],
    "opacity": 0.887,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0422",
    "name": "vellum book wove 110# long grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1241,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 752227,
        "heightMicrons": 1065600
      },
      {
        "widthMicrons": 649672,
        "heightMicrons": 924165
      }
    ],
    "opacity": 0.97,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0423",
    "name": "vellum book wove 62# short grain",
    "basisWeightLb": 62,
    "caliperMicrons": 702,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 747211,
        "heightMicrons": 1062641
      },
      {
        "widthMicrons": 639451,
        "heightMicrons": 932739
      }
    ],
    "opacity": 0.933,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0424",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 738,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757074,
        "heightMicrons": 1045181
      },
      {
        "widthMicrons": 656272,
        "heightMicrons": 924560
      }
    ],
    "opacity": 0.961,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0425",
    "name": "vellum book wove 161# short grain",
    "basisWeightLb": 161,
    "caliperMicrons": 1818,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744514,
        "heightMicrons": 1033823
      },
      {
        "widthMicrons": 654983,
        "heightMicrons": 933317
      }
    ],
    "opacity": 0.898,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0426",
    "name": "vellum book wove 143# long grain",
    "basisWeightLb": 143,
    "caliperMicrons": 1614,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758849,
        "heightMicrons": 1041154
      },
      {
        "widthMicrons": 653754,
        "heightMicrons": 920622
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0427",
    "name": "vellum book wove 131# long grain",
    "basisWeightLb": 131,
    "caliperMicrons": 1468,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745141,
        "heightMicrons": 1054658
      },
      {
        "widthMicrons": 639691,
        "heightMicrons": 925515
      }
    ],
    "opacity": 0.896,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0428",
    "name": "vellum book wove 162# long grain",
    "basisWeightLb": 162,
    "caliperMicrons": 1816,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 734347,
        "heightMicrons": 1060252
      },
      {
        "widthMicrons": 653669,
        "heightMicrons": 919165
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0429",
    "name": "vellum book wove 178# long grain",
    "basisWeightLb": 178,
    "caliperMicrons": 2009,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 723754,
        "heightMicrons": 1054730
      },
      {
        "widthMicrons": 643271,
        "heightMicrons": 932117
      }
    ],
    "opacity": 0.89,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0430",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 736,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758537,
        "heightMicrons": 1040258
      },
      {
        "widthMicrons": 655657,
        "heightMicrons": 925814
      }
    ],
    "opacity": 0.972,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0431",
    "name": "vellum book wove 118# short grain",
    "basisWeightLb": 118,
    "caliperMicrons": 1334,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 728780,
        "heightMicrons": 1024690
      },
      {
        "widthMicrons": 648846,
        "heightMicrons": 916048
      }
    ],
    "opacity": 0.979,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0432",
    "name": "vellum book wove 114# short grain",
    "basisWeightLb": 114,
    "caliperMicrons": 1289,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754685,
        "heightMicrons": 1051709
      },
      {
        "widthMicrons": 652348,
        "heightMicrons": 929135
      }
    ],
    "opacity": 0.887,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0433",
    "name": "vellum book wove 137# short grain",
    "basisWeightLb": 137,
    "caliperMicrons": 1537,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 746496,
        "heightMicrons": 1062211
      },
      {
        "widthMicrons": 653435,
        "heightMicrons": 915185
      }
    ],
    "opacity": 0.952,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0434",
    "name": "vellum book wove 90# long grain",
    "basisWeightLb": 90,
    "caliperMicrons": 1025,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 735683,
        "heightMicrons": 1041382
      },
      {
        "widthMicrons": 647486,
        "heightMicrons": 926154
      }
    ],
    "opacity": 0.923,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0435",
    "name": "vellum book wove 122# short grain",
    "basisWeightLb": 122,
    "caliperMicrons": 1381,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 755854,
        "heightMicrons": 1029671
      },
      {
        "widthMicrons": 642959,
        "heightMicrons": 931358
      }
    ],
    "opacity": 0.893,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0436",
    "name": "vellum book wove 126# short grain",
    "basisWeightLb": 126,
    "caliperMicrons": 1421,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741528,
        "heightMicrons": 1052121
      },
      {
        "widthMicrons": 653811,
        "heightMicrons": 917989
      }
    ],
    "opacity": 0.932,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0437",
    "name": "vellum book wove 96# short grain",
    "basisWeightLb": 96,
    "caliperMicrons": 1084,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 752082,
        "heightMicrons": 1063875
      },
      {
        "widthMicrons": 649933,
        "heightMicrons": 922267
      }
    ],
    "opacity": 0.942,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0438",
    "name": "vellum book wove 158# long grain",
    "basisWeightLb": 158,
    "caliperMicrons": 1783,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 739125,
        "heightMicrons": 1066605
      },
      {
        "widthMicrons": 657499,
        "heightMicrons": 928421
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0439",
    "name": "vellum book wove 69# short grain",
    "basisWeightLb": 69,
    "caliperMicrons": 774,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 758135,
        "heightMicrons": 1055096
      },
      {
        "widthMicrons": 651139,
        "heightMicrons": 924049
      }
    ],
    "opacity": 0.972,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0440",
    "name": "vellum book wove 148# short grain",
    "basisWeightLb": 148,
    "caliperMicrons": 1673,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 752183,
        "heightMicrons": 1042636
      },
      {
        "widthMicrons": 646566,
        "heightMicrons": 929965
      }
    ],
    "opacity": 0.974,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0441",
    "name": "vellum book wove 139# long grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1563,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 746435,
        "heightMicrons": 1057871
      },
      {
        "widthMicrons": 640131,
        "heightMicrons": 914949
      }
    ],
    "opacity": 0.887,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0442",
    "name": "vellum book wove 132# long grain",
    "basisWeightLb": 132,
    "caliperMicrons": 1490,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 730783,
        "heightMicrons": 1043828
      },
      {
        "widthMicrons": 653546,
        "heightMicrons": 933357
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0443",
    "name": "vellum book wove 127# short grain",
    "basisWeightLb": 127,
    "caliperMicrons": 1437,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 757797,
        "heightMicrons": 1022322
      },
      {
        "widthMicrons": 645623,
        "heightMicrons": 928005
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0444",
    "name": "vellum book wove 112# long grain",
    "basisWeightLb": 112,
    "caliperMicrons": 1264,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 726963,
        "heightMicrons": 1057614
      },
      {
        "widthMicrons": 643917,
        "heightMicrons": 933849
      }
    ],
    "opacity": 0.958,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0445",
    "name": "vellum book wove 119# short grain",
    "basisWeightLb": 119,
    "caliperMicrons": 1340,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744568,
        "heightMicrons": 1049330
      },
      {
        "widthMicrons": 656464,
        "heightMicrons": 920149
      }
    ],
    "opacity": 0.927,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0446",
    "name": "vellum book wove 145# short grain",
    "basisWeightLb": 145,
    "caliperMicrons": 1628,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 750338,
        "heightMicrons": 1033952
      },
      {
        "widthMicrons": 652224,
        "heightMicrons": 918667
      }
    ],
    "opacity": 0.967,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0447",
    "name": "vellum book wove 89# long grain",
    "basisWeightLb": 89,
    "caliperMicrons": 1008,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 727095,
        "heightMicrons": 1026677
      },
      {
        "widthMicrons": 646179,
        "heightMicrons": 932654
      }
    ],
    "opacity": 0.921,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0448",
    "name": "vellum book wove 139# long grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1559,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 729039,
        "heightMicrons": 1067877
      },
      {
        "widthMicrons": 638739,
        "heightMicrons": 920164
      }
    ],
    "opacity": 0.91,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0449",
    "name": "vellum book wove 128# short grain",
    "basisWeightLb": 128,
    "caliperMicrons": 1442,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 726177,
        "heightMicrons": 1059086
      },
      {
        "widthMicrons": 648990,
        "heightMicrons": 924306
      }
    ],
    "opacity": 0.905,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0450",
    "name": "vellum book wove 153# long grain",
    "basisWeightLb": 153,
    "caliperMicrons": 1729,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 742844,
        "heightMicrons": 1063606
      },
      {
        "widthMicrons": 642463,
        "heightMicrons": 916679
      }
    ],
    "opacity": 0.948,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0451",
    "name": "vellum book wove 134# long grain",
    "basisWeightLb": 134,
    "caliperMicrons": 1511,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 735730,
        "heightMicrons": 1064817
      },
      {
        "widthMicrons": 644902,
        "heightMicrons": 920441
      }
    ],
    "opacity": 0.926,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0452",
    "name": "vellum book wove 146# short grain",
    "basisWeightLb": 146,
    "caliperMicrons": 1644,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 742919,
        "heightMicrons": 1057356
      },
      {
        "widthMicrons": 647071,
        "heightMicrons": 918276
      }
    ],
    "opacity": 0.885,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0453",
    "name": "vellum book wove 121# long grain",
    "basisWeightLb": 121,
    "caliperMicrons": 1365,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 756960,
        "heightMicrons": 1065935
      },
      {
        "widthMicrons": 649651,
        "heightMicrons": 916857
      }
    ],
    "opacity": 0.912,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0454",
    "name": "vellum book wove 110# long grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1236,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 752000,
        "heightMicrons": 1031166
      },
      {
        "widthMicrons": 657744,
        "heightMicrons": 931780
      }
    ],
    "opacity": 0.914,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0455",
    "name": "vellum book wove 145# short grain",
    "basisWeightLb": 145,
    "caliperMicrons": 1634,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 730166,
        "heightMicrons": 1049929
      },
      {
        "widthMicrons": 643552,
        "heightMicrons": 925927
      }
    ],
    "opacity": 0.894,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0456",
    "name": "vellum book wove 62# short grain",
    "basisWeightLb": 62,
    "caliperMicrons": 700,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 752134,
        "heightMicrons": 1058669
      },
      {
        "widthMicrons": 657094,
        "heightMicrons": 928911
      }
    ],
    "opacity": 0.921,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0457",
    "name": "vellum book wove 175# short grain",
    "basisWeightLb": 175,
    "caliperMicrons": 1967,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 725235,
        "heightMicrons": 1048180
      },
      {
        "widthMicrons": 646665,
        "heightMicrons": 932644
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0458",
    "name": "vellum book wove 98# short grain",
    "basisWeightLb": 98,
    "caliperMicrons": 1115,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 750992,
        "heightMicrons": 1051974
      },
      {
        "widthMicrons": 653680,
        "heightMicrons": 921114
      }
    ],
    "opacity": 0.93,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0459",
    "name": "vellum book wove 169# long grain",
    "basisWeightLb": 169,
    "caliperMicrons": 1897,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 750494,
        "heightMicrons": 1068362
      },
      {
        "widthMicrons": 656884,
        "heightMicrons": 921371
      }
    ],
    "opacity": 0.904,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0460",
    "name": "vellum book wove 110# short grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1246,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 743666,
        "heightMicrons": 1056496
      },
      {
        "widthMicrons": 641598,
        "heightMicrons": 924899
      }
    ],
    "opacity": 0.926,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0461",
    "name": "vellum book wove 68# short grain",
    "basisWeightLb": 68,
    "caliperMicrons": 777,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 720569,
        "heightMicrons": 1042207
      },
      {
        "widthMicrons": 651646,
        "heightMicrons": 918108
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0462",
    "name": "vellum book wove 84# long grain",
    "basisWeightLb": 84,
    "caliperMicrons": 948,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 731798,
        "heightMicrons": 1031712
      },
      {
        "widthMicrons": 644667,
        "heightMicrons": 926681
      }
    ],
    "opacity": 0.894,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0463",
    "name": "vellum book wove 96# short grain",
    "basisWeightLb": 96,
    "caliperMicrons": 1085,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 746051,
        "heightMicrons": 1035493
      },
      {
        "widthMicrons": 645429,
        "heightMicrons": 927772
      }
    ],
    "opacity": 0.974,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0464",
    "name": "vellum book wove 78# long grain",
    "basisWeightLb": 78,
    "caliperMicrons": 880,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 748407,
        "heightMicrons": 1046282
      },
      {
        "widthMicrons": 644470,
        "heightMicrons": 917077
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0465",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 743,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 742870,
        "heightMicrons": 1061326
      },
      {
        "widthMicrons": 648244,
        "heightMicrons": 926265
      }
    ],
    "opacity": 0.914,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0466",
    "name": "vellum book wove 89# short grain",
    "basisWeightLb": 89,
    "caliperMicrons": 1001,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 726511,
        "heightMicrons": 1022164
      },
      {
        "widthMicrons": 646707,
        "heightMicrons": 928339
      }
    ],
    "opacity": 0.954,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0467",
    "name": "vellum book wove 155# short grain",
    "basisWeightLb": 155,
    "caliperMicrons": 1740,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 743692,
        "heightMicrons": 1038236
      },
      {
        "widthMicrons": 657137,
        "heightMicrons": 927367
      }
    ],
    "opacity": 0.907,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0468",
    "name": "vellum book wove 96# short grain",
    "basisWeightLb": 96,
    "caliperMicrons": 1082,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 722196,
        "heightMicrons": 1027193
      },
      {
        "widthMicrons": 643888,
        "heightMicrons": 921704
      }
    ],
    "opacity": 0.892,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0469",
    "name": "vellum book wove 96# long grain",
    "basisWeightLb": 96,
    "caliperMicrons": 1090,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 729118,
        "heightMicrons": 1043561
      },
      {
        "widthMicrons": 649852,
        "heightMicrons": 929920
      }
    ],
    "opacity": 0.93,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0470",
    "name": "vellum book wove 74# long grain",
    "basisWeightLb": 74,
    "caliperMicrons": 834,
    "finish": "silk",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 756949,
        "heightMicrons": 1020776
      },
      {
        "widthMicrons": 641032,
        "heightMicrons": 928029
      }
    ],
    "opacity": 0.905,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0471",
    "name": "vellum book wove 73# short grain",
    "basisWeightLb": 73,
    "caliperMicrons": 829,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 740688,
        "heightMicrons": 1041734
      },
      {
        "widthMicrons": 638589,
        "heightMicrons": 929543
      }
    ],
    "opacity": 0.945,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0472",
    "name": "vellum book wove 97# short grain",
    "basisWeightLb": 97,
    "caliperMicrons": 1103,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751907,
        "heightMicrons": 1056258
      },
      {
        "widthMicrons": 652777,
        "heightMicrons": 915392
      }
    ],
    "opacity": 0.976,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0473",
    "name": "vellum book wove 171# long grain",
    "basisWeightLb": 171,
    "caliperMicrons": 1926,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 753899,
        "heightMicrons": 1069984
      },
      {
        "widthMicrons": 644222,
        "heightMicrons": 927591
      }
    ],
    "opacity": 0.944,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0474",
    "name": "vellum book wove 63# short grain",
    "basisWeightLb": 63,
    "caliperMicrons": 722,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 753416,
        "heightMicrons": 1043139
      },
      {
        "widthMicrons": 653021,
        "heightMicrons": 924283
      }
    ],
    "opacity": 0.886,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0475",
    "name": "vellum book wove 153# short grain",
    "basisWeightLb": 153,
    "caliperMicrons": 1723,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735423,
        "heightMicrons": 1024316
      },
      {
        "widthMicrons": 643336,
        "heightMicrons": 915401
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0476",
    "name": "vellum book wove 134# short grain",
    "basisWeightLb": 134,
    "caliperMicrons": 1502,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 724155,
        "heightMicrons": 1022293
      },
      {
        "widthMicrons": 651913,
        "heightMicrons": 927367
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0477",
    "name": "vellum book wove 139# long grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1559,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 720950,
        "heightMicrons": 1038880
      },
      {
        "widthMicrons": 642581,
        "heightMicrons": 915974
      }
    ],
    "opacity": 0.93,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0478",
    "name": "vellum book wove 133# short grain",
    "basisWeightLb": 133,
    "caliperMicrons": 1504,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 734998,
        "heightMicrons": 1060219
      },
      {
        "widthMicrons": 642881,
        "heightMicrons": 919647
      }
    ],
    "opacity": 0.961,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0479",
    "name": "vellum book wove 142# short grain",
    "basisWeightLb": 142,
    "caliperMicrons": 1605,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 727499,
        "heightMicrons": 1057894
      },
      {
        "widthMicrons": 639729,
        "heightMicrons": 916601
      }
    ],
    "opacity": 0.901,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0480",
    "name": "vellum book wove 123# short grain",
    "basisWeightLb": 123,
    "caliperMicrons": 1387,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 755759,
        "heightMicrons": 1058823
      },
      {
        "widthMicrons": 639393,
        "heightMicrons": 933545
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0481",
    "name": "vellum book wove 176# short grain",
    "basisWeightLb": 176,
    "caliperMicrons": 1987,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 733404,
        "heightMicrons": 1063500
      },
      {
        "widthMicrons": 643447,
        "heightMicrons": 921172
      }
    ],
    "opacity": 0.89,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0482",
    "name": "vellum book wove 166# short grain",
    "basisWeightLb": 166,
    "caliperMicrons": 1861,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 721470,
        "heightMicrons": 1031565
      },
      {
        "widthMicrons": 647176,
        "heightMicrons": 932318
      }
    ],
    "opacity": 0.959,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0483",
    "name": "vellum book wove 114# short grain",
    "basisWeightLb": 114,
    "caliperMicrons": 1287,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 738118,
        "heightMicrons": 1068369
      },
      {
        "widthMicrons": 655408,
        "heightMicrons": 924582
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0484",
    "name": "vellum book wove 130# short grain",
    "basisWeightLb": 130,
    "caliperMicrons": 1472,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 725033,
        "heightMicrons": 1051511
      },
      {
        "widthMicrons": 653938,
        "heightMicrons": 924926
      }
    ],
    "opacity": 0.881,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0485",
    "name": "vellum book wove 77# short grain",
    "basisWeightLb": 77,
    "caliperMicrons": 880,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 723042,
        "heightMicrons": 1068287
      },
      {
        "widthMicrons": 646013,
        "heightMicrons": 920229
      }
    ],
    "opacity": 0.97,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0486",
    "name": "vellum book wove 125# short grain",
    "basisWeightLb": 125,
    "caliperMicrons": 1416,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 729285,
        "heightMicrons": 1047716
      },
      {
        "widthMicrons": 657557,
        "heightMicrons": 922951
      }
    ],
    "opacity": 0.935,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0487",
    "name": "vellum book wove 148# long grain",
    "basisWeightLb": 148,
    "caliperMicrons": 1667,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 753858,
        "heightMicrons": 1058587
      },
      {
        "widthMicrons": 646207,
        "heightMicrons": 918833
      }
    ],
    "opacity": 0.888,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0488",
    "name": "vellum book wove 165# short grain",
    "basisWeightLb": 165,
    "caliperMicrons": 1862,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741594,
        "heightMicrons": 1034200
      },
      {
        "widthMicrons": 639904,
        "heightMicrons": 920000
      }
    ],
    "opacity": 0.949,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0489",
    "name": "vellum book wove 142# short grain",
    "basisWeightLb": 142,
    "caliperMicrons": 1597,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754948,
        "heightMicrons": 1045813
      },
      {
        "widthMicrons": 650719,
        "heightMicrons": 918085
      }
    ],
    "opacity": 0.921,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0490",
    "name": "vellum book wove 71# short grain",
    "basisWeightLb": 71,
    "caliperMicrons": 797,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 732002,
        "heightMicrons": 1021737
      },
      {
        "widthMicrons": 648784,
        "heightMicrons": 918487
      }
    ],
    "opacity": 0.881,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0491",
    "name": "vellum book wove 123# short grain",
    "basisWeightLb": 123,
    "caliperMicrons": 1382,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 720695,
        "heightMicrons": 1020667
      },
      {
        "widthMicrons": 653009,
        "heightMicrons": 929163
      }
    ],
    "opacity": 0.923,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0492",
    "name": "vellum book wove 115# short grain",
    "basisWeightLb": 115,
    "caliperMicrons": 1301,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 724605,
        "heightMicrons": 1053958
      },
      {
        "widthMicrons": 653432,
        "heightMicrons": 916791
      }
    ],
    "opacity": 0.954,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0493",
    "name": "vellum book wove 144# long grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1623,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755354,
        "heightMicrons": 1069157
      },
      {
        "widthMicrons": 650328,
        "heightMicrons": 929368
      }
    ],
    "opacity": 0.976,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0494",
    "name": "vellum book wove 141# long grain",
    "basisWeightLb": 141,
    "caliperMicrons": 1587,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 741985,
        "heightMicrons": 1046716
      },
      {
        "widthMicrons": 654404,
        "heightMicrons": 932255
      }
    ],
    "opacity": 0.902,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0495",
    "name": "vellum book wove 60# long grain",
    "basisWeightLb": 60,
    "caliperMicrons": 684,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 734950,
        "heightMicrons": 1053223
      },
      {
        "widthMicrons": 653515,
        "heightMicrons": 920912
      }
    ],
    "opacity": 0.917,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0496",
    "name": "vellum book wove 85# long grain",
    "basisWeightLb": 85,
    "caliperMicrons": 968,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 720912,
        "heightMicrons": 1020655
      },
      {
        "widthMicrons": 648268,
        "heightMicrons": 924471
      }
    ],
    "opacity": 0.942,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0497",
    "name": "vellum book wove 99# short grain",
    "basisWeightLb": 99,
    "caliperMicrons": 1117,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 727864,
        "heightMicrons": 1023321
      },
      {
        "widthMicrons": 649588,
        "heightMicrons": 923467
      }
    ],
    "opacity": 0.915,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0498",
    "name": "vellum book wove 144# short grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1630,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 732394,
        "heightMicrons": 1036552
      },
      {
        "widthMicrons": 645975,
        "heightMicrons": 914580
      }
    ],
    "opacity": 0.916,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0499",
    "name": "vellum book wove 91# long grain",
    "basisWeightLb": 91,
    "caliperMicrons": 1029,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 753853,
        "heightMicrons": 1026443
      },
      {
        "widthMicrons": 649011,
        "heightMicrons": 920178
      }
    ],
    "opacity": 0.912,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0500",
    "name": "vellum book wove 88# short grain",
    "basisWeightLb": 88,
    "caliperMicrons": 1003,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 725978,
        "heightMicrons": 1049194
      },
      {
        "widthMicrons": 649223,
        "heightMicrons": 928466
      }
    ],
    "opacity": 0.902,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0501",
    "name": "vellum book wove 73# short grain",
    "basisWeightLb": 73,
    "caliperMicrons": 820,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 742953,
        "heightMicrons": 1065055
      },
      {
        "widthMicrons": 655785,
        "heightMicrons": 918245
      }
    ],
    "opacity": 0.921,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0502",
    "name": "vellum book wove 108# long grain",
    "basisWeightLb": 108,
    "caliperMicrons": 1218,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725936,
        "heightMicrons": 1020674
      },
      {
        "widthMicrons": 639359,
        "heightMicrons": 927208
      }
    ],
    "opacity": 0.882,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0503",
    "name": "vellum book wove 132# short grain",
    "basisWeightLb": 132,
    "caliperMicrons": 1494,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 724181,
        "heightMicrons": 1030486
      },
      {
        "widthMicrons": 655633,
        "heightMicrons": 928749
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0504",
    "name": "vellum book wove 144# long grain",
    "basisWeightLb": 144,
    "caliperMicrons": 1615,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 743639,
        "heightMicrons": 1056705
      },
      {
        "widthMicrons": 656968,
        "heightMicrons": 918988
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0505",
    "name": "vellum book wove 134# short grain",
    "basisWeightLb": 134,
    "caliperMicrons": 1509,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 731814,
        "heightMicrons": 1020750
      },
      {
        "widthMicrons": 646443,
        "heightMicrons": 926887
      }
    ],
    "opacity": 0.929,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0506",
    "name": "vellum book wove 175# long grain",
    "basisWeightLb": 175,
    "caliperMicrons": 1962,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 739659,
        "heightMicrons": 1066683
      },
      {
        "widthMicrons": 646326,
        "heightMicrons": 916711
      }
    ],
    "opacity": 0.913,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0507",
    "name": "vellum book wove 79# long grain",
    "basisWeightLb": 79,
    "caliperMicrons": 898,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 743347,
        "heightMicrons": 1063448
      },
      {
        "widthMicrons": 650148,
        "heightMicrons": 921416
      }
    ],
    "opacity": 0.929,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0508",
    "name": "vellum book wove 85# short grain",
    "basisWeightLb": 85,
    "caliperMicrons": 959,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 738544,
        "heightMicrons": 1030233
      },
      {
        "widthMicrons": 641830,
        "heightMicrons": 915390
      }
    ],
    "opacity": 0.953,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0509",
    "name": "vellum book wove 118# short grain",
    "basisWeightLb": 118,
    "caliperMicrons": 1338,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 723241,
        "heightMicrons": 1051875
      },
      {
        "widthMicrons": 643186,
        "heightMicrons": 918421
      }
    ],
    "opacity": 0.928,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0510",
    "name": "vellum book wove 97# short grain",
    "basisWeightLb": 97,
    "caliperMicrons": 1088,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744689,
        "heightMicrons": 1038038
      },
      {
        "widthMicrons": 654668,
        "heightMicrons": 925671
      }
    ],
    "opacity": 0.924,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0511",
    "name": "vellum book wove 167# short grain",
    "basisWeightLb": 167,
    "caliperMicrons": 1875,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741133,
        "heightMicrons": 1050995
      },
      {
        "widthMicrons": 656489,
        "heightMicrons": 914546
      }
    ],
    "opacity": 0.917,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0512",
    "name": "vellum book wove 148# long grain",
    "basisWeightLb": 148,
    "caliperMicrons": 1663,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 742703,
        "heightMicrons": 1069747
      },
      {
        "widthMicrons": 656318,
        "heightMicrons": 929109
      }
    ],
    "opacity": 0.949,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0513",
    "name": "vellum book wove 109# long grain",
    "basisWeightLb": 109,
    "caliperMicrons": 1230,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745044,
        "heightMicrons": 1067812
      },
      {
        "widthMicrons": 651025,
        "heightMicrons": 930157
      }
    ],
    "opacity": 0.921,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0514",
    "name": "vellum book wove 61# short grain",
    "basisWeightLb": 61,
    "caliperMicrons": 699,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 732294,
        "heightMicrons": 1035508
      },
      {
        "widthMicrons": 647526,
        "heightMicrons": 933592
      }
    ],
    "opacity": 0.9,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0515",
    "name": "vellum book wove 133# long grain",
    "basisWeightLb": 133,
    "caliperMicrons": 1492,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744871,
        "heightMicrons": 1049744
      },
      {
        "widthMicrons": 638625,
        "heightMicrons": 925994
      }
    ],
    "opacity": 0.924,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0516",
    "name": "vellum book wove 98# long grain",
    "basisWeightLb": 98,
    "caliperMicrons": 1108,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 754572,
        "heightMicrons": 1043116
      },
      {
        "widthMicrons": 655060,
        "heightMicrons": 928351
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0517",
    "name": "vellum book wove 61# long grain",
    "basisWeightLb": 61,
    "caliperMicrons": 696,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 723883,
        "heightMicrons": 1048781
      },
      {
        "widthMicrons": 650076,
        "heightMicrons": 933442
      }
    ],
    "opacity": 0.892,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0518",
    "name": "vellum book wove 146# short grain",
    "basisWeightLb": 146,
    "caliperMicrons": 1640,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 742122,
        "heightMicrons": 1022642
      },
      {
        "widthMicrons": 656414,
        "heightMicrons": 924985
      }
    ],
    "opacity": 0.932,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0519",
    "name": "vellum book wove 152# long grain",
    "basisWeightLb": 152,
    "caliperMicrons": 1713,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 742214,
        "heightMicrons": 1054948
      },
      {
        "widthMicrons": 642487,
        "heightMicrons": 929209
      }
    ],
    "opacity": 0.92,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0520",
    "name": "vellum book wove 86# long grain",
    "basisWeightLb": 86,
    "caliperMicrons": 977,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 748395,
        "heightMicrons": 1032570
      },
      {
        "widthMicrons": 651950,
        "heightMicrons": 914918
      }
    ],
    "opacity": 0.884,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0521",
    "name": "vellum book wove 142# short grain",
    "basisWeightLb": 142,
    "caliperMicrons": 1607,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 726071,
        "heightMicrons": 1029192
      },
      {
        "widthMicrons": 644593,
        "heightMicrons": 928432
      }
    ],
    "opacity": 0.906,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0522",
    "name": "vellum book wove 154# long grain",
    "basisWeightLb": 154,
    "caliperMicrons": 1728,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744832,
        "heightMicrons": 1051887
      },
      {
        "widthMicrons": 647565,
        "heightMicrons": 916596
      }
    ],
    "opacity": 0.935,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0523",
    "name": "vellum book wove 159# short grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1797,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 746601,
        "heightMicrons": 1048130
      },
      {
        "widthMicrons": 645473,
        "heightMicrons": 915318
      }
    ],
    "opacity": 0.953,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0524",
    "name": "vellum book wove 128# long grain",
    "basisWeightLb": 128,
    "caliperMicrons": 1441,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 751678,
        "heightMicrons": 1037314
      },
      {
        "widthMicrons": 648517,
        "heightMicrons": 924071
      }
    ],
    "opacity": 0.964,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0525",
    "name": "vellum book wove 147# short grain",
    "basisWeightLb": 147,
    "caliperMicrons": 1655,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 739964,
        "heightMicrons": 1069392
      },
      {
        "widthMicrons": 651157,
        "heightMicrons": 920673
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0526",
    "name": "vellum book wove 179# long grain",
    "basisWeightLb": 179,
    "caliperMicrons": 2007,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 720917,
        "heightMicrons": 1039177
      },
      {
        "widthMicrons": 640093,
        "heightMicrons": 919581
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0527",
    "name": "vellum book wove 172# long grain",
    "basisWeightLb": 172,
    "caliperMicrons": 1934,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 759328,
        "heightMicrons": 1026771
      },
      {
        "widthMicrons": 650423,
        "heightMicrons": 928973
      }
    ],
    "opacity": 0.955,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0528",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 744,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 740644,
        "heightMicrons": 1058382
      },
      {
        "widthMicrons": 648003,
        "heightMicrons": 928696
      }
    ],
    "opacity": 0.964,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0529",
    "name": "vellum book wove 89# short grain",
    "basisWeightLb": 89,
    "caliperMicrons": 1010,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 759936,
        "heightMicrons": 1032886
      },
      {
        "widthMicrons": 641715,
        "heightMicrons": 916831
      }
    ],
    "opacity": 0.963,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0530",
    "name": "vellum book wove 168# long grain",
    "basisWeightLb": 168,
    "caliperMicrons": 1888,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 723029,
        "heightMicrons": 1029930
      },
      {
        "widthMicrons": 651688,
        "heightMicrons": 916954
      }
    ],
    "opacity": 0.89,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0531",
    "name": "vellum book wove 133# long grain",
    "basisWeightLb": 133,
    "caliperMicrons": 1497,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 750803,
        "heightMicrons": 1058653
      },
      {
        "widthMicrons": 652389,
        "heightMicrons": 928608
      }
    ],
    "opacity": 0.915,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0532",
    "name": "vellum book wove 89# long grain",
    "basisWeightLb": 89,
    "caliperMicrons": 1015,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 757199,
        "heightMicrons": 1041318
      },
      {
        "widthMicrons": 657705,
        "heightMicrons": 930879
      }
    ],
    "opacity": 0.908,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0533",
    "name": "vellum book wove 164# short grain",
    "basisWeightLb": 164,
    "caliperMicrons": 1841,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 754540,
        "heightMicrons": 1064681
      },
      {
        "widthMicrons": 655566,
        "heightMicrons": 917502
      }
    ],
    "opacity": 0.885,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0534",
    "name": "vellum book wove 70# short grain",
    "basisWeightLb": 70,
    "caliperMicrons": 791,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 732877,
        "heightMicrons": 1054361
      },
      {
        "widthMicrons": 657202,
        "heightMicrons": 918205
      }
    ],
    "opacity": 0.952,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0535",
    "name": "vellum book wove 102# short grain",
    "basisWeightLb": 102,
    "caliperMicrons": 1150,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 756079,
        "heightMicrons": 1041580
      },
      {
        "widthMicrons": 648517,
        "heightMicrons": 933275
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0536",
    "name": "vellum book wove 109# short grain",
    "basisWeightLb": 109,
    "caliperMicrons": 1238,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751742,
        "heightMicrons": 1053265
      },
      {
        "widthMicrons": 643500,
        "heightMicrons": 914504
      }
    ],
    "opacity": 0.907,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0537",
    "name": "vellum book wove 169# short grain",
    "basisWeightLb": 169,
    "caliperMicrons": 1905,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744186,
        "heightMicrons": 1028020
      },
      {
        "widthMicrons": 641417,
        "heightMicrons": 926828
      }
    ],
    "opacity": 0.968,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0538",
    "name": "vellum book wove 132# long grain",
    "basisWeightLb": 132,
    "caliperMicrons": 1495,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 722321,
        "heightMicrons": 1042605
      },
      {
        "widthMicrons": 652779,
        "heightMicrons": 927795
      }
    ],
    "opacity": 0.977,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0539",
    "name": "vellum book wove 100# long grain",
    "basisWeightLb": 100,
    "caliperMicrons": 1120,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 737979,
        "heightMicrons": 1056537
      },
      {
        "widthMicrons": 651366,
        "heightMicrons": 933128
      }
    ],
    "opacity": 0.889,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0540",
    "name": "vellum book wove 90# long grain",
    "basisWeightLb": 90,
    "caliperMicrons": 1025,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758210,
        "heightMicrons": 1030262
      },
      {
        "widthMicrons": 652483,
        "heightMicrons": 923904
      }
    ],
    "opacity": 0.884,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0541",
    "name": "vellum book wove 118# short grain",
    "basisWeightLb": 118,
    "caliperMicrons": 1326,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741699,
        "heightMicrons": 1064856
      },
      {
        "widthMicrons": 641092,
        "heightMicrons": 917133
      }
    ],
    "opacity": 0.902,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0542",
    "name": "vellum book wove 81# long grain",
    "basisWeightLb": 81,
    "caliperMicrons": 911,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749945,
        "heightMicrons": 1039234
      },
      {
        "widthMicrons": 641850,
        "heightMicrons": 930610
      }
    ],
    "opacity": 0.926,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0543",
    "name": "vellum book wove 109# long grain",
    "basisWeightLb": 109,
    "caliperMicrons": 1223,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 723981,
        "heightMicrons": 1048050
      },
      {
        "widthMicrons": 647366,
        "heightMicrons": 928085
      }
    ],
    "opacity": 0.94,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0544",
    "name": "vellum book wove 154# short grain",
    "basisWeightLb": 154,
    "caliperMicrons": 1733,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 734878,
        "heightMicrons": 1044370
      },
      {
        "widthMicrons": 641756,
        "heightMicrons": 917180
      }
    ],
    "opacity": 0.891,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0545",
    "name": "vellum book wove 131# long grain",
    "basisWeightLb": 131,
    "caliperMicrons": 1479,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725866,
        "heightMicrons": 1052172
      },
      {
        "widthMicrons": 652890,
        "heightMicrons": 925350
      }
    ],
    "opacity": 0.905,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0546",
    "name": "vellum book wove 108# long grain",
    "basisWeightLb": 108,
    "caliperMicrons": 1226,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 756168,
        "heightMicrons": 1021666
      },
      {
        "widthMicrons": 645749,
        "heightMicrons": 919064
      }
    ],
    "opacity": 0.941,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0547",
    "name": "vellum book wove 67# short grain",
    "basisWeightLb": 67,
    "caliperMicrons": 766,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 721126,
        "heightMicrons": 1065120
      },
      {
        "widthMicrons": 639411,
        "heightMicrons": 927680
      }
    ],
    "opacity": 0.884,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0548",
    "name": "vellum book wove 176# short grain",
    "basisWeightLb": 176,
    "caliperMicrons": 1979,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 737995,
        "heightMicrons": 1068834
      },
      {
        "widthMicrons": 647018,
        "heightMicrons": 922085
      }
    ],
    "opacity": 0.967,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0549",
    "name": "vellum book wove 161# long grain",
    "basisWeightLb": 161,
    "caliperMicrons": 1819,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 728931,
        "heightMicrons": 1067476
      },
      {
        "widthMicrons": 642368,
        "heightMicrons": 926718
      }
    ],
    "opacity": 0.914,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0550",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 740,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751264,
        "heightMicrons": 1050279
      },
      {
        "widthMicrons": 643374,
        "heightMicrons": 930115
      }
    ],
    "opacity": 0.975,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0551",
    "name": "vellum book wove 60# long grain",
    "basisWeightLb": 60,
    "caliperMicrons": 681,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 751443,
        "heightMicrons": 1061378
      },
      {
        "widthMicrons": 641011,
        "heightMicrons": 922383
      }
    ],
    "opacity": 0.959,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0552",
    "name": "vellum book wove 85# short grain",
    "basisWeightLb": 85,
    "caliperMicrons": 968,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751447,
        "heightMicrons": 1042086
      },
      {
        "widthMicrons": 657936,
        "heightMicrons": 922149
      }
    ],
    "opacity": 0.913,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0553",
    "name": "vellum book wove 131# short grain",
    "basisWeightLb": 131,
    "caliperMicrons": 1481,
    "finish": "super-matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 750604,
        "heightMicrons": 1060939
      },
      {
        "widthMicrons": 641754,
        "heightMicrons": 933047
      }
    ],
    "opacity": 0.968,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0554",
    "name": "vellum book wove 95# long grain",
    "basisWeightLb": 95,
    "caliperMicrons": 1074,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 746369,
        "heightMicrons": 1028670
      },
      {
        "widthMicrons": 649479,
        "heightMicrons": 931116
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0555",
    "name": "vellum book wove 61# short grain",
    "basisWeightLb": 61,
    "caliperMicrons": 685,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 752510,
        "heightMicrons": 1056785
      },
      {
        "widthMicrons": 640035,
        "heightMicrons": 917932
      }
    ],
    "opacity": 0.943,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0556",
    "name": "vellum book wove 159# long grain",
    "basisWeightLb": 159,
    "caliperMicrons": 1795,
    "finish": "lustre",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 720209,
        "heightMicrons": 1023945
      },
      {
        "widthMicrons": 656483,
        "heightMicrons": 923787
      }
    ],
    "opacity": 0.904,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0557",
    "name": "vellum book wove 63# long grain",
    "basisWeightLb": 63,
    "caliperMicrons": 709,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 752943,
        "heightMicrons": 1037091
      },
      {
        "widthMicrons": 657850,
        "heightMicrons": 930079
      }
    ],
    "opacity": 0.894,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0558",
    "name": "vellum book wove 69# long grain",
    "basisWeightLb": 69,
    "caliperMicrons": 781,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725466,
        "heightMicrons": 1061463
      },
      {
        "widthMicrons": 656749,
        "heightMicrons": 914724
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0559",
    "name": "vellum book wove 109# long grain",
    "basisWeightLb": 109,
    "caliperMicrons": 1226,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 730499,
        "heightMicrons": 1035438
      },
      {
        "widthMicrons": 646909,
        "heightMicrons": 930705
      }
    ],
    "opacity": 0.968,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0560",
    "name": "vellum book wove 151# long grain",
    "basisWeightLb": 151,
    "caliperMicrons": 1696,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 758027,
        "heightMicrons": 1067680
      },
      {
        "widthMicrons": 647015,
        "heightMicrons": 925887
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0561",
    "name": "vellum book wove 64# long grain",
    "basisWeightLb": 64,
    "caliperMicrons": 731,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 744134,
        "heightMicrons": 1021142
      },
      {
        "widthMicrons": 649635,
        "heightMicrons": 923902
      }
    ],
    "opacity": 0.98,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0562",
    "name": "vellum book wove 60# short grain",
    "basisWeightLb": 60,
    "caliperMicrons": 677,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 730707,
        "heightMicrons": 1050423
      },
      {
        "widthMicrons": 645507,
        "heightMicrons": 926778
      }
    ],
    "opacity": 0.964,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0563",
    "name": "vellum book wove 130# short grain",
    "basisWeightLb": 130,
    "caliperMicrons": 1462,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 729225,
        "heightMicrons": 1062530
      },
      {
        "widthMicrons": 650152,
        "heightMicrons": 930354
      }
    ],
    "opacity": 0.927,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0564",
    "name": "vellum book wove 71# long grain",
    "basisWeightLb": 71,
    "caliperMicrons": 804,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 746510,
        "heightMicrons": 1040649
      },
      {
        "widthMicrons": 655994,
        "heightMicrons": 919703
      }
    ],
    "opacity": 0.954,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0565",
    "name": "vellum book wove 142# short grain",
    "basisWeightLb": 142,
    "caliperMicrons": 1603,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 748048,
        "heightMicrons": 1050239
      },
      {
        "widthMicrons": 645725,
        "heightMicrons": 914869
      }
    ],
    "opacity": 0.944,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0566",
    "name": "vellum book wove 171# short grain",
    "basisWeightLb": 171,
    "caliperMicrons": 1920,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 743324,
        "heightMicrons": 1046364
      },
      {
        "widthMicrons": 639730,
        "heightMicrons": 916017
      }
    ],
    "opacity": 0.939,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0567",
    "name": "vellum book wove 60# short grain",
    "basisWeightLb": 60,
    "caliperMicrons": 678,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 748069,
        "heightMicrons": 1027773
      },
      {
        "widthMicrons": 646459,
        "heightMicrons": 932566
      }
    ],
    "opacity": 0.901,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0568",
    "name": "vellum book wove 121# short grain",
    "basisWeightLb": 121,
    "caliperMicrons": 1367,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 732403,
        "heightMicrons": 1061694
      },
      {
        "widthMicrons": 654497,
        "heightMicrons": 933934
      }
    ],
    "opacity": 0.947,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0569",
    "name": "vellum book wove 137# short grain",
    "basisWeightLb": 137,
    "caliperMicrons": 1541,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 735250,
        "heightMicrons": 1024554
      },
      {
        "widthMicrons": 655771,
        "heightMicrons": 925674
      }
    ],
    "opacity": 0.931,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0570",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 745,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 749702,
        "heightMicrons": 1052311
      },
      {
        "widthMicrons": 652914,
        "heightMicrons": 926422
      }
    ],
    "opacity": 0.895,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0571",
    "name": "vellum book wove 127# long grain",
    "basisWeightLb": 127,
    "caliperMicrons": 1438,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 740318,
        "heightMicrons": 1052729
      },
      {
        "widthMicrons": 654050,
        "heightMicrons": 924412
      }
    ],
    "opacity": 0.891,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0572",
    "name": "vellum book wove 139# long grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1562,
    "finish": "matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 727981,
        "heightMicrons": 1026004
      },
      {
        "widthMicrons": 640545,
        "heightMicrons": 927736
      }
    ],
    "opacity": 0.889,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0573",
    "name": "vellum book wove 133# short grain",
    "basisWeightLb": 133,
    "caliperMicrons": 1496,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 729617,
        "heightMicrons": 1058048
      },
      {
        "widthMicrons": 648886,
        "heightMicrons": 929657
      }
    ],
    "opacity": 0.935,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0574",
    "name": "vellum book wove 141# short grain",
    "basisWeightLb": 141,
    "caliperMicrons": 1597,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 752389,
        "heightMicrons": 1050479
      },
      {
        "widthMicrons": 643274,
        "heightMicrons": 921658
      }
    ],
    "opacity": 0.96,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0575",
    "name": "vellum book wove 125# long grain",
    "basisWeightLb": 125,
    "caliperMicrons": 1408,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 749479,
        "heightMicrons": 1026841
      },
      {
        "widthMicrons": 650110,
        "heightMicrons": 918686
      }
    ],
    "opacity": 0.948,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0576",
    "name": "vellum book wove 105# short grain",
    "basisWeightLb": 105,
    "caliperMicrons": 1179,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741579,
        "heightMicrons": 1027940
      },
      {
        "widthMicrons": 639305,
        "heightMicrons": 929841
      }
    ],
    "opacity": 0.929,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0577",
    "name": "vellum book wove 117# short grain",
    "basisWeightLb": 117,
    "caliperMicrons": 1328,
    "finish": "matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 734854,
        "heightMicrons": 1068258
      },
      {
        "widthMicrons": 652478,
        "heightMicrons": 923454
      }
    ],
    "opacity": 0.95,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0578",
    "name": "vellum book wove 138# long grain",
    "basisWeightLb": 138,
    "caliperMicrons": 1558,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 729836,
        "heightMicrons": 1065517
      },
      {
        "widthMicrons": 647986,
        "heightMicrons": 928388
      }
    ],
    "opacity": 0.948,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0579",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 744,
    "finish": "silk",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 724915,
        "heightMicrons": 1032839
      },
      {
        "widthMicrons": 642349,
        "heightMicrons": 930820
      }
    ],
    "opacity": 0.907,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0580",
    "name": "vellum book wove 138# short grain",
    "basisWeightLb": 138,
    "caliperMicrons": 1563,
    "finish": "silk",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 743377,
        "heightMicrons": 1045011
      },
      {
        "widthMicrons": 645823,
        "heightMicrons": 915962
      }
    ],
    "opacity": 0.909,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0581",
    "name": "vellum book wove 102# short grain",
    "basisWeightLb": 102,
    "caliperMicrons": 1160,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 749379,
        "heightMicrons": 1048745
      },
      {
        "widthMicrons": 655083,
        "heightMicrons": 929072
      }
    ],
    "opacity": 0.978,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0582",
    "name": "vellum book wove 79# long grain",
    "basisWeightLb": 79,
    "caliperMicrons": 893,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 721040,
        "heightMicrons": 1061062
      },
      {
        "widthMicrons": 656960,
        "heightMicrons": 928862
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0583",
    "name": "vellum book wove 148# short grain",
    "basisWeightLb": 148,
    "caliperMicrons": 1661,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744562,
        "heightMicrons": 1037878
      },
      {
        "widthMicrons": 657939,
        "heightMicrons": 915348
      }
    ],
    "opacity": 0.944,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0584",
    "name": "vellum book wove 90# short grain",
    "basisWeightLb": 90,
    "caliperMicrons": 1020,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 727030,
        "heightMicrons": 1022469
      },
      {
        "widthMicrons": 653387,
        "heightMicrons": 927659
      }
    ],
    "opacity": 0.979,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0585",
    "name": "vellum book wove 150# long grain",
    "basisWeightLb": 150,
    "caliperMicrons": 1681,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 757251,
        "heightMicrons": 1034284
      },
      {
        "widthMicrons": 649358,
        "heightMicrons": 915380
      }
    ],
    "opacity": 0.92,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0586",
    "name": "vellum book wove 77# long grain",
    "basisWeightLb": 77,
    "caliperMicrons": 877,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 741429,
        "heightMicrons": 1046861
      },
      {
        "widthMicrons": 646332,
        "heightMicrons": 931966
      }
    ],
    "opacity": 0.922,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0587",
    "name": "vellum book wove 178# long grain",
    "basisWeightLb": 178,
    "caliperMicrons": 2001,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 736548,
        "heightMicrons": 1064922
      },
      {
        "widthMicrons": 653101,
        "heightMicrons": 933978
      }
    ],
    "opacity": 0.971,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0588",
    "name": "vellum book wove 125# long grain",
    "basisWeightLb": 125,
    "caliperMicrons": 1411,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 721477,
        "heightMicrons": 1039899
      },
      {
        "widthMicrons": 639202,
        "heightMicrons": 922381
      }
    ],
    "opacity": 0.893,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0589",
    "name": "vellum book wove 106# long grain",
    "basisWeightLb": 106,
    "caliperMicrons": 1199,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 721682,
        "heightMicrons": 1054513
      },
      {
        "widthMicrons": 648515,
        "heightMicrons": 921196
      }
    ],
    "opacity": 0.9,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0590",
    "name": "vellum book wove 71# long grain",
    "basisWeightLb": 71,
    "caliperMicrons": 804,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745225,
        "heightMicrons": 1066342
      },
      {
        "widthMicrons": 652581,
        "heightMicrons": 923459
      }
    ],
    "opacity": 0.96,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0591",
    "name": "vellum book wove 140# long grain",
    "basisWeightLb": 140,
    "caliperMicrons": 1568,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 729653,
        "heightMicrons": 1064702
      },
      {
        "widthMicrons": 639068,
        "heightMicrons": 922526
      }
    ],
    "opacity": 0.904,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0592",
    "name": "vellum book wove 127# long grain",
    "basisWeightLb": 127,
    "caliperMicrons": 1429,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 729026,
        "heightMicrons": 1028985
      },
      {
        "widthMicrons": 653011,
        "heightMicrons": 922378
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0593",
    "name": "vellum book wove 167# short grain",
    "basisWeightLb": 167,
    "caliperMicrons": 1878,
    "finish": "matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 737707,
        "heightMicrons": 1029028
      },
      {
        "widthMicrons": 638902,
        "heightMicrons": 914724
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0594",
    "name": "vellum book wove 152# long grain",
    "basisWeightLb": 152,
    "caliperMicrons": 1718,
    "finish": "matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 742813,
        "heightMicrons": 1042939
      },
      {
        "widthMicrons": 650371,
        "heightMicrons": 915537
      }
    ],
    "opacity": 0.967,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0595",
    "name": "vellum book wove 85# short grain",
    "basisWeightLb": 85,
    "caliperMicrons": 969,
    "finish": "lustre",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 745810,
        "heightMicrons": 1020263
      },
      {
        "widthMicrons": 657013,
        "heightMicrons": 914115
      }
    ],
    "opacity": 0.902,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0596",
    "name": "vellum book wove 139# long grain",
    "basisWeightLb": 139,
    "caliperMicrons": 1561,
    "finish": "lustre",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 725805,
        "heightMicrons": 1030040
      },
      {
        "widthMicrons": 638235,
        "heightMicrons": 918963
      }
    ],
    "opacity": 0.887,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0597",
    "name": "vellum book wove 110# short grain",
    "basisWeightLb": 110,
    "caliperMicrons": 1238,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 741258,
        "heightMicrons": 1044935
      },
      {
        "widthMicrons": 647391,
        "heightMicrons": 916499
      }
    ],
    "opacity": 0.923,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0598",
    "name": "vellum book wove 67# short grain",
    "basisWeightLb": 67,
    "caliperMicrons": 753,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 736598,
        "heightMicrons": 1028590
      },
      {
        "widthMicrons": 645735,
        "heightMicrons": 919003
      }
    ],
    "opacity": 0.916,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0599",
    "name": "vellum book wove 175# short grain",
    "basisWeightLb": 175,
    "caliperMicrons": 1970,
    "finish": "lustre",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 744706,
        "heightMicrons": 1051832
      },
      {
        "widthMicrons": 657729,
        "heightMicrons": 924824
      }
    ],
    "opacity": 0.934,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0600",
    "name": "vellum book wove 65# long grain",
    "basisWeightLb": 65,
    "caliperMicrons": 733,
    "finish": "super-matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 745662,
        "heightMicrons": 1046928
      },
      {
        "widthMicrons": 650645,
        "heightMicrons": 933271
      }
    ],
    "opacity": 0.883,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0601",
    "name": "vellum book wove 67# long grain",
    "basisWeightLb": 67,
    "caliperMicrons": 757,
    "finish": "super-matt",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 724066,
        "heightMicrons": 1067910
      },
      {
        "widthMicrons": 646121,
        "heightMicrons": 928048
      }
    ],
    "opacity": 0.901,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0602",
    "name": "vellum book wove 66# short grain",
    "basisWeightLb": 66,
    "caliperMicrons": 754,
    "finish": "matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 749617,
        "heightMicrons": 1044185
      },
      {
        "widthMicrons": 638742,
        "heightMicrons": 916184
      }
    ],
    "opacity": 0.967,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0603",
    "name": "vellum book wove 121# long grain",
    "basisWeightLb": 121,
    "caliperMicrons": 1362,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 723862,
        "heightMicrons": 1050508
      },
      {
        "widthMicrons": 650622,
        "heightMicrons": 918691
      }
    ],
    "opacity": 0.933,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0604",
    "name": "vellum book wove 84# short grain",
    "basisWeightLb": 84,
    "caliperMicrons": 956,
    "finish": "silk",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 722874,
        "heightMicrons": 1029438
      },
      {
        "widthMicrons": 657247,
        "heightMicrons": 923981
      }
    ],
    "opacity": 0.953,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0605",
    "name": "vellum book wove 154# long grain",
    "basisWeightLb": 154,
    "caliperMicrons": 1731,
    "finish": "silk",
    "color": "natural",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 751607,
        "heightMicrons": 1037748
      },
      {
        "widthMicrons": 648437,
        "heightMicrons": 926426
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0606",
    "name": "vellum book wove 65# short grain",
    "basisWeightLb": 65,
    "caliperMicrons": 734,
    "finish": "matt",
    "color": "cream",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 733338,
        "heightMicrons": 1064590
      },
      {
        "widthMicrons": 656712,
        "heightMicrons": 930085
      }
    ],
    "opacity": 0.921,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0607",
    "name": "vellum book wove 168# long grain",
    "basisWeightLb": 168,
    "caliperMicrons": 1893,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 734243,
        "heightMicrons": 1024935
      },
      {
        "widthMicrons": 654387,
        "heightMicrons": 932656
      }
    ],
    "opacity": 0.938,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0608",
    "name": "vellum book wove 149# long grain",
    "basisWeightLb": 149,
    "caliperMicrons": 1682,
    "finish": "silk",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 728788,
        "heightMicrons": 1050800
      },
      {
        "widthMicrons": 646863,
        "heightMicrons": 931037
      }
    ],
    "opacity": 0.882,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0609",
    "name": "vellum book wove 134# long grain",
    "basisWeightLb": 134,
    "caliperMicrons": 1514,
    "finish": "silk",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 728344,
        "heightMicrons": 1057482
      },
      {
        "widthMicrons": 641984,
        "heightMicrons": 930194
      }
    ],
    "opacity": 0.929,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 28-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0610",
    "name": "vellum book wove 106# short grain",
    "basisWeightLb": 106,
    "caliperMicrons": 1194,
    "finish": "super-matt",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 728617,
        "heightMicrons": 1020525
      },
      {
        "widthMicrons": 649432,
        "heightMicrons": 917771
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0611",
    "name": "vellum book wove 171# long grain",
    "basisWeightLb": 171,
    "caliperMicrons": 1916,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 755356,
        "heightMicrons": 1042645
      },
      {
        "widthMicrons": 657781,
        "heightMicrons": 925409
      }
    ],
    "opacity": 0.962,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0612",
    "name": "vellum book wove 120# long grain",
    "basisWeightLb": 120,
    "caliperMicrons": 1358,
    "finish": "lustre",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 742621,
        "heightMicrons": 1057032
      },
      {
        "widthMicrons": 656905,
        "heightMicrons": 917733
      }
    ],
    "opacity": 0.966,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0613",
    "name": "vellum book wove 123# long grain",
    "basisWeightLb": 123,
    "caliperMicrons": 1386,
    "finish": "matt",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 727145,
        "heightMicrons": 1020806
      },
      {
        "widthMicrons": 648038,
        "heightMicrons": 933174
      }
    ],
    "opacity": 0.975,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0614",
    "name": "vellum book wove 74# short grain",
    "basisWeightLb": 74,
    "caliperMicrons": 840,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751986,
        "heightMicrons": 1022219
      },
      {
        "widthMicrons": 640504,
        "heightMicrons": 931917
      }
    ],
    "opacity": 0.922,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0615",
    "name": "vellum book wove 153# long grain",
    "basisWeightLb": 153,
    "caliperMicrons": 1727,
    "finish": "matt",
    "color": "bright-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 740418,
        "heightMicrons": 1029595
      },
      {
        "widthMicrons": 655529,
        "heightMicrons": 928699
      }
    ],
    "opacity": 0.911,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 32-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0616",
    "name": "vellum book wove 73# short grain",
    "basisWeightLb": 73,
    "caliperMicrons": 818,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 755042,
        "heightMicrons": 1069429
      },
      {
        "widthMicrons": 653790,
        "heightMicrons": 925865
      }
    ],
    "opacity": 0.945,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 16-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0617",
    "name": "vellum book wove 67# long grain",
    "basisWeightLb": 67,
    "caliperMicrons": 754,
    "finish": "super-matt",
    "color": "cream",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 736877,
        "heightMicrons": 1026797
      },
      {
        "widthMicrons": 646583,
        "heightMicrons": 923070
      }
    ],
    "opacity": 0.922,
    "recommendedPress": "continuous-web",
    "notes": "Certified for two-up 20-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0618",
    "name": "vellum book wove 81# long grain",
    "basisWeightLb": 81,
    "caliperMicrons": 911,
    "finish": "lustre",
    "color": "blue-white",
    "grain": "long",
    "sheetSizes": [
      {
        "widthMicrons": 722235,
        "heightMicrons": 1037398
      },
      {
        "widthMicrons": 653234,
        "heightMicrons": 925738
      }
    ],
    "opacity": 0.914,
    "recommendedPress": "sheetfed-toner",
    "notes": "Certified for two-up 24-page signatures with long grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0619",
    "name": "vellum book wove 76# short grain",
    "basisWeightLb": 76,
    "caliperMicrons": 855,
    "finish": "silk",
    "color": "bright-white",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 720310,
        "heightMicrons": 1068272
      },
      {
        "widthMicrons": 657108,
        "heightMicrons": 933125
      }
    ],
    "opacity": 0.891,
    "recommendedPress": "half-web",
    "notes": "Certified for two-up 28-page signatures with short grain feeding from the longer edge."
  },
  {
    "id": "VP-PAPER-0620",
    "name": "vellum book wove 150# short grain",
    "basisWeightLb": 150,
    "caliperMicrons": 1697,
    "finish": "super-matt",
    "color": "natural",
    "grain": "short",
    "sheetSizes": [
      {
        "widthMicrons": 751544,
        "heightMicrons": 1024901
      },
      {
        "widthMicrons": 640594,
        "heightMicrons": 923857
      }
    ],
    "opacity": 0.891,
    "recommendedPress": "sheetfed-offset",
    "notes": "Certified for two-up 32-page signatures with short grain feeding from the longer edge."
  }
];
