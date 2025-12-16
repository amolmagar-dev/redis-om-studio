// Mock data for Phase 1 UI development
// This will be replaced with real Redis data in Phase 2

export const mockKeyGroups = [
  {
    name: "advisoryCauseRuleBlockMapping",
    type: "hash",
    count: 1,
    percentage: "<1%",
  },
  { name: "bull", type: "hash", count: 68, percentage: "21%" },
  { name: "causes", type: "hash", count: 1, percentage: "<1%" },
  { name: "categories", type: "hash", count: 8, percentage: "<1%" },
  { name: "derivedParameters", type: "hash", count: 1, percentage: "<1%" },
  { name: "failureAdvisories", type: "hash", count: 1, percentage: "<1%" },
  { name: "NoonAllPacketsInfoSinceDeparture", type: "hash", count: 1, percentage: "<1%" },
  { name: "ParameterMapping", type: "hash", count: 2, percentage: "<1%" },
  { name: "ruleBlocks", type: "hash", count: 1, percentage: "<1%" },
  { name: "ruleConfigs", type: "hash", count: 1, percentage: "<1%" },
  { name: "ruleParameterMapping", type: "hash", count: 1, percentage: "<1%" },
  { name: "standardParameter", type: "hash", count: 1, percentage: "<1%" },
  { name: "Users", type: "hash", count: 208, percentage: "64%" },
  { name: "vessel", type: "hash", count: 33, percentage: "10%" },
  { name: "VesselJourneyCounter", type: "hash", count: 1, percentage: "<1%" },
  { name: "widgetFile", type: "hash", count: 5, percentage: "2%" },
];

export const mockDocuments = [
  {
    _id: "661f9062c3966d023d3b5618",
    categoryName: "HSSE",
    isDeleted: false,
    isSyncedBy: ["664dd9a354408effdefd648c"],
    createdAt: "2024-04-17T09:03:30.337+00:00",
    updatedAt: "2025-01-15T05:49:00.936+00:00",
  },
  {
    _id: "6628f194acaa781b3361c5a9",
    categoryName: "Certificates",
    isDeleted: false,
    isSyncedBy: ["664dd9a354408effdefd648c"],
    createdAt: "2024-04-24T11:48:36.107+00:00",
    updatedAt: "2025-01-15T05:49:04.187+00:00",
  },
  {
    _id: "6629ff1aacaa781b336a3502",
    categoryName: "SMS",
    isDeleted: false,
    isSyncedBy: ["664dd9a354408effdefd648c"],
    createdAt: "2024-04-25T06:58:34.856+00:00",
    updatedAt: "2025-01-15T05:49:07.413+00:00",
  },
  {
    _id: "66712ee294982294e1cf7443",
    categoryName: "Bryan test",
    isDeleted: false,
    isSyncedBy: ["664dd9a354408effdefd648c"],
    createdAt: "2024-06-18T06:53:22.103+00:00",
    updatedAt: "2025-01-15T05:49:10.641+00:00",
  },
  {
    _id: "66a2b3c7d4e5f6a7b8c9d0e1",
    categoryName: "Safety",
    isDeleted: false,
    isSyncedBy: ["664dd9a354408effdefd648c"],
    createdAt: "2024-07-25T14:22:15.892+00:00",
    updatedAt: "2025-01-15T05:49:13.254+00:00",
  },
  {
    _id: "66b4c5d6e7f8a9b0c1d2e3f4",
    categoryName: "Operations",
    isDeleted: false,
    isSyncedBy: ["664dd9a354408effdefd648c"],
    createdAt: "2024-08-08T08:15:42.331+00:00",
    updatedAt: "2025-01-15T05:49:16.678+00:00",
  },
  {
    _id: "66c7d8e9f0a1b2c3d4e5f6a7",
    categoryName: "Maintenance",
    isDeleted: false,
    isSyncedBy: ["664dd9a354408effdefd648c"],
    createdAt: "2024-08-22T11:33:28.445+00:00",
    updatedAt: "2025-01-15T05:49:19.912+00:00",
  },
  {
    _id: "66d9e0f1a2b3c4d5e6f7a8b9",
    categoryName: "Training",
    isDeleted: false,
    isSyncedBy: ["664dd9a354408effdefd648c"],
    createdAt: "2024-09-05T16:45:51.667+00:00",
    updatedAt: "2025-01-15T05:49:22.334+00:00",
  },
];

export const mockSchema = {
  prefix: "categories",
  keyCount: 8,
  sampleSize: 8,
  fields: [
    {
      name: "_id",
      type: "objectId",
      required: true,
      samples: ["661f9062c3966d023d3b5618", "6628f194acaa781b3361c5a9"],
    },
    {
      name: "categoryName",
      type: "string",
      required: true,
      samples: ["HSSE", "Certificates", "SMS"],
    },
    {
      name: "isDeleted",
      type: "boolean",
      required: true,
      samples: [false, false, false],
    },
    {
      name: "isSyncedBy",
      type: "array",
      required: true,
      samples: [["664dd9a354408effdefd648c"]],
    },
    {
      name: "createdAt",
      type: "date",
      required: true,
      samples: ["2024-04-17T09:03:30.337+00:00"],
    },
    {
      name: "updatedAt",
      type: "date",
      required: true,
      samples: ["2025-01-15T05:49:00.936+00:00"],
    },
  ],
};

export const mockIndexes = [
  {
    name: "idx:categories",
    prefix: "categories:",
    fields: ["categoryName", "isDeleted"],
    documents: 8,
  },
];

export const mockConnection = {
  id: 1,
  name: "local redis",
  host: "127.0.0.1",
  port: "6379",
  type: "standalone",
};

export const mockStats = {
  totalKeys: 326,
  scannedKeys: 326,
  lastRefresh: new Date().toISOString(),
  memoryUsage: "0.25%",
  dbIndex: 0,
};

