/**
 * A real run of Legally AI's search over its full set of judgments, saved so the page can draw it.
 * Made with the project's own code (backend/retrieval.py, lexical.py, rerank.py and ensemble.py).
 * The app also rewrites the question in legal terms before searching. That step was left out.
 */

/** One character per judgment, 2015 to 2024 in order: its passages divided by six, in base 36. */
export const LENGTHS =
  "646323334583234534422c4147153994ef95659501ah453g384a00613474zz552k2335688i774344c2495353231223464244916724134e92222222c54264e4437cg4he342cg6546668465323226ha79bz2a857588414586422b3b42342343266535536b8z878d884b83686534639235122ac77767213339a142243222e6673452321192220344219845213244453212122213343z2644856754965221d5473t4733b48464767678943465z868mza287t9rga6r295582723c745307j64426544l595636e6623365ah5267273222463225563321022u564423484327o232i21234276bc1caw2act3da8fe4331d3624251229212416923a32d5g242b8536535322c7845e9839h2428j86644b449b363e3348622mafa748423g6266z46b2322235144374d4611724al6645222a278g7x222226g3w236l25162222m46n3h533544422488225678a4253442411203434212112252932g8347ecc4638331529aka11342121453a2j32226214472d61432233452823353424264489z658538442324775a0323393f6982444229562z622a24372z2f8e2622734265347744466k6214368983744423265543a937334447n177bk37353nna15z87i3779a9q57db45224845412865765462238231936bc1454g134b3d4e214ug84bc221236485276e45784584524294932125aza656592245222476934780483y98l8rrombaf4l9felq47h6c59ux774ep641567q7gjcc4g314427ak228862242654946435625267825szh5424664585425k2742a62a52cb346265a114c5c434c7378221z4a18843r2b326864a5qb7537783325236352cms8368663a43c8gm4u4634l4z385656b667cg4a23z233y3jezsxgyzd9zzzofc5264i561646124022j446c2234a6242439442726721bv33731ukh566q6iw54362h44bz4b8c348ce6hizzz7d42256229122846566766221344734232544256465856445324624224585528262332175365545a8k32r266325a942a347443833e8m2671943531c356g1bhfa86g6222447287g6fg6d47db45211497542dmfde57cdx24452423222123c75853583t337276563f272492212341q265482245g77b5629z475976324233420244644532212243115e49946g6a4a23q185455z656d24333656613583234737i5ha8h46dqi777232d3cr2e4324446442667326722566644m2462ce34j78a984585234397616524385359441844a56556346e43262a43i93226462283kd242243612a14475836c8j48752eme2g84o8rm5gzu684421z64bi7445z6d344n3622663439c84381118j79545652252975362488864345445k299585185a6648g2222q2841426733235z474433i2885425696o4gs33756u376a7435k3bg54245336664faa23675taed81123bk7jz54335233254aa33d145324";

export type Search = {
  id: string;
  label: string;
  question: string;
  /** The judgments behind the 40 closest passages, best first, as positions in LENGTHS. */
  meaning: number[];
  keyword: number[];
  /** The 40 passages kept after merging: rank by meaning, rank by keyword, column in `top`. -1 is none. */
  merged: [number, number, number][];
  top: { name: string; cite: string; outcome: string }[];
  /** How the comparable judgments ended for whoever brought the case. */
  allowed: number;
  dismissed: number;
  mixed: number;
};

export const SEARCHES: Search[] = [
  {
    id: "land",
    label: "Land sale",
    question: "The trial court rejected my suit for specific performance of an agreement to sell land. Should I appeal?",
    meaning: [600, 641, 401, 423, 407, 445, 1836, 890, 1423, 471, 1062, 1010, 1257, 1836, 237, 993, 1010, 1558, 401, 961, 1861, 1924, 641, 1010, 1654, 1472, 621, 1996, 1861, 461, 1996, 529, 1152, 445, 1836, 268, 1931, 1483, 1522, 1536],
    keyword: [879, 1297, 1324, 1827, 1996, 401, 1931, 961, 1068, 830, 1297, 1456, 1827, 1456, 993, 1297, 1324, 445, 1836, 997, 1456, 1456, 1010, 1010, 1010, 401, 758, 1010, 445, 445, 993, 522, 1827, 1297, 640, 993, 1861, 1924, 401, 1010],
    merged: [[5, 17, -1], [23, 22, 3], [16, 39, 3], [21, 37, -1], [0, -1, -1], [3, -1, -1], [4, -1, -1], [-1, 5, -1], [-1, 7, 2], [-1, 8, -1], [-1, 9, -1], [2, -1, -1], [-1, 14, -1], [-1, 0, 4], [-1, 4, -1], [1, -1, -1], [-1, 1, -1], [-1, 2, 0], [-1, 3, 1], [9, -1, -1], [6, -1, -1], [-1, 6, -1], [7, -1, -1], [11, -1, 3], [8, -1, -1], [12, -1, -1], [-1, 12, 1], [26, -1, -1], [27, -1, -1], [10, -1, -1], [-1, 10, -1], [-1, 28, -1], [14, -1, -1], [-1, 11, -1], [13, -1, -1], [-1, 13, -1], [15, -1, -1], [-1, 15, -1], [-1, 16, 0], [17, -1, -1]],
    allowed: 6,
    dismissed: 4,
    mixed: 3,
    top: [
      { name: "Yashwantrao Deshmukh v. Raghunath Saindane", cite: "[2021] 6 S.C.R. 1125", outcome: "Disposed of" },
      { name: "Lakha Singh v. Balwinder Singh", cite: "[2024] 10 S.C.R. 79", outcome: "Appeal allowed" },
      { name: "Beemaneni Maha Lakshmi v. Gangumalla Appa Rao", cite: "[2019] 7 S.C.R. 490", outcome: "Appeal dismissed" },
      { name: "B. Santoshamma v. D. Sarala", cite: "[2020] 11 S.C.R. 1", outcome: "Appeal dismissed" },
      { name: "Kapilaben v. Ashok Kumar Jayantilal Sheth", cite: "[2019] 17 S.C.R. 247", outcome: "Appeal allowed" },
    ],
  },
  {
    id: "cheque",
    label: "Bounced cheque",
    question: "A cheque I issued bounced and the payee filed a complaint under section 138. I had already paid the debt in cash. Will I be acquitted?",
    meaning: [1461, 1205, 1461, 1827, 1021, 1516, 1487, 1205, 1461, 331, 731, 1021, 1516, 351, 351, 1977, 848, 1599, 1197, 222, 832, 351, 1866, 1197, 1644, 162, 1092, 1894, 331, 279, 1827, 1819, 791, 1487, 842, 1175, 351, 279, 848, 1487],
    keyword: [112, 1208, 1351, 1461, 1208, 1461, 1351, 1461, 1461, 1461, 1277, 1461, 842, 1277, 1666, 1439, 1351, 1461, 1351, 1088, 1270, 842, 1299, 1918, 112, 1088, 1461, 1351, 1461, 1351, 842, 979, 1461, 1208, 1461, 405, 1270, 1956, 1270, 1461],
    merged: [[-1, 2, 1], [7, -1, -1], [8, -1, 2], [11, -1, -1], [-1, 11, 2], [0, -1, 2], [-1, 0, 3], [16, -1, -1], [1, -1, -1], [-1, 1, 0], [-1, 5, 2], [2, -1, 2], [3, -1, -1], [-1, 3, 2], [20, -1, -1], [4, -1, -1], [-1, 4, 0], [5, -1, -1], [6, -1, -1], [-1, 6, 1], [-1, 7, 2], [-1, 8, 2], [-1, 26, 2], [9, -1, -1], [-1, 9, 2], [27, -1, -1], [10, -1, -1], [-1, 10, -1], [-1, 29, 1], [-1, 30, -1], [12, -1, -1], [-1, 12, -1], [31, -1, -1], [13, -1, -1], [-1, 13, -1], [14, -1, -1], [-1, 14, 4], [15, -1, -1], [-1, 15, -1], [-1, 34, 2]],
    allowed: 5,
    dismissed: 1,
    mixed: 1,
    top: [
      { name: "Gimpex v. Manoj Goel", cite: "[2021] 11 S.C.R. 432", outcome: "Partly allowed" },
      { name: "Bhupesh Rathod v. Dayashankar Prasad Chaurasia", cite: "[2021] 7 S.C.R. 319", outcome: "Appeal allowed" },
      { name: "Dashrathbhai Patel v. Hitesh Patel", cite: "[2022] 16 S.C.R. 522", outcome: "Appeal dismissed" },
      { name: "HMT Watches v. M.A. Abida", cite: "[2015] 3 S.C.R. 719", outcome: "Appeal allowed" },
      { name: "K. Hymavathi v. State of Andhra Pradesh", cite: "[2023] 14 S.C.R. 412", outcome: "Appeal allowed" },
    ],
  },
  {
    id: "loan",
    label: "Bank loan",
    question: "The bank classified my loan as a non-performing asset and invoked SARFAESI without a proper notice. Can I get relief?",
    meaning: [1227, 1227, 1412, 1978, 1286, 1227, 753, 1290, 501, 1810, 1227, 1774, 1386, 1386, 1876, 1678, 1042, 1227, 508, 696, 1386, 1507, 1386, 1798, 1891, 1702, 1286, 1288, 1891, 377, 925, 576, 162, 1412, 1798, 1042, 1386, 1412, 1798, 1386],
    keyword: [1891, 729, 1288, 1386, 1288, 1508, 1508, 610, 1042, 1711, 1508, 1978, 696, 1386, 1508, 1494, 1711, 1702, 1978, 1508, 1374, 1178, 1978, 1978, 1042, 1318, 696, 696, 610, 1050, 816, 1386, 1494, 1386, 1374, 1386, 1386, 1178, 1178, 1042],
    merged: [[28, 0, 0], [3, 11, 4], [16, 24, -1], [12, 31, -1], [25, 17, -1], [36, 13, -1], [0, -1, -1], [35, 39, -1], [1, -1, -1], [-1, 4, 2], [-1, 12, -1], [-1, 1, -1], [5, -1, -1], [2, -1, -1], [-1, 2, 2], [-1, 3, -1], [-1, 7, -1], [4, -1, -1], [-1, 5, 1], [6, -1, -1], [-1, 6, 1], [-1, 23, 4], [7, -1, -1], [8, -1, -1], [-1, 8, -1], [9, -1, -1], [-1, 9, 3], [10, -1, -1], [-1, 10, 1], [11, -1, -1], [-1, 30, -1], [13, -1, -1], [14, -1, -1], [-1, 14, 1], [15, -1, -1], [-1, 15, -1], [-1, 16, 3], [17, -1, -1], [18, -1, -1], [-1, 18, 4]],
    allowed: 3,
    dismissed: 0,
    mixed: 3,
    top: [
      { name: "Central Bank of India v. Shanmugavelu", cite: "[2024] 2 S.C.R. 12", outcome: "Disposed of" },
      { name: "Phoenix ARC v. Vishwa Bharati Vidya Mandir", cite: "[2022] 1 S.C.R. 950", outcome: "Appeal allowed" },
      { name: "Asset Reconstruction Company v. Bishal Jaiswal", cite: "[2021] 3 S.C.R. 524", outcome: "Disposed of" },
      { name: "Sidha Neelkanth Paper v. Prudent ARC", cite: "[2023] 1 S.C.R. 553", outcome: "Disposed of" },
      { name: "Pro Knits v. Canara Bank", cite: "[2024] 8 S.C.R. 140", outcome: "Appeal allowed" },
    ],
  },
  {
    id: "dismissed",
    label: "Dismissal",
    question: "My employer terminated me without notice or any inquiry after 12 years of service. Can I challenge the dismissal?",
    meaning: [1360, 1686, 654, 681, 1205, 990, 1827, 209, 309, 990, 1205, 1516, 1244, 951, 731, 654, 243, 1451, 1644, 1121, 1461, 1366, 992, 1099, 951, 254, 425, 1512, 618, 1644, 75, 198, 654, 654, 60, 226, 351, 198, 1644, 198],
    keyword: [0, 1551, 1462, 243, 1205, 1498, 1205, 951, 654, 1266, 1599, 1224, 990, 351, 1419, 1021, 1551, 585, 279, 624, 1266, 1563, 8, 984, 654, 346, 776, 617, 589, 709, 1095, 1131, 1197, 1244, 1228, 1644, 617, 635, 1244, 1495],
    merged: [[10, 6, -1], [4, 4, -1], [16, 3, 4], [13, 7, -1], [33, 8, 3], [-1, 2, 0], [3, -1, -1], [-1, 11, 2], [-1, 15, -1], [0, -1, -1], [-1, 0, 1], [1, -1, -1], [-1, 1, -1], [2, -1, 3], [-1, 21, -1], [5, -1, -1], [-1, 5, -1], [6, -1, -1], [7, -1, -1], [-1, 24, 3], [8, -1, -1], [26, -1, -1], [9, -1, -1], [-1, 9, -1], [-1, 27, -1], [-1, 10, -1], [28, -1, -1], [11, -1, -1], [12, -1, -1], [-1, 12, -1], [-1, 13, -1], [17, -1, -1], [14, -1, -1], [-1, 14, -1], [15, -1, 3], [-1, 16, -1], [-1, 17, -1], [18, -1, -1], [-1, 18, -1], [-1, 22, -1]],
    allowed: 2,
    dismissed: 0,
    mixed: 0,
    top: [
      { name: "Abhay Jain v. High Court of Judicature for Rajasthan", cite: "[2022] 16 S.C.R. 693", outcome: "Appeal allowed" },
      { name: "Veerendra Kumar Dubey v. Chief of Army Staff", cite: "[2015] 10 S.C.R. 1013", outcome: "Appeal allowed" },
      { name: "Ravinder Kumar Dhariwal v. Union of India", cite: "[2021] 13 S.C.R. 823", outcome: "Appeal allowed" },
      { name: "Sanjay Jain v. National Aviation Co. of India", cite: "[2018] 13 S.C.R. 740", outcome: "Appeal allowed" },
      { name: "Md. Zamil Ahmed v. State of Bihar", cite: "[2016] 2 S.C.R. 341", outcome: "Appeal allowed" },
    ],
  },
];
