const base = process.env.GARAGE_URL ?? "http://127.0.0.1:5188";
const response = await fetch(`${base}/api/storage/optimize`, {
  method: "POST",
  headers: process.env.GARAGE_ACCESS_KEY
    ? { "X-Garage-Key": process.env.GARAGE_ACCESS_KEY }
    : {},
});
const report = await response.json();
if (!response.ok)
  throw new Error(report.message ?? `存储优化失败：${response.status}`);
console.log(
  JSON.stringify(
    {
      status: report.status,
      beforeMB: report.beforeBytes / 1048576,
      afterMB: report.afterBytes / 1048576,
      savedMB: report.savedBytes / 1048576,
      changedFiles: report.changedFiles,
      appliedJobsPruned: report.appliedJobsPruned,
      backupDirectory: report.backupDirectory,
      backupMB: report.backupBytes / 1048576,
      protectedJobs: report.protectedJobs,
    },
    null,
    2,
  ),
);
