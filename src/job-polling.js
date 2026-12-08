export async function pollJob({
  id,
  request,
  onUpdate,
  isCurrent = () => true,
  wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  initial,
}) {
  let last = initial ?? { id, status: "running", progress: 0 },
    failures = 0;
  while (isCurrent()) {
    let job;
    try {
      job = await request(`/jobs/${id}`);
      failures = 0;
    } catch (error) {
      if (!isCurrent()) return null;
      if (error.code === "NO_JOB") {
        onUpdate({ ...last, status: "failed", message: error.message });
        return null;
      }
      failures++;
      if (failures >= 3) {
        onUpdate({
          ...last,
          status: "disconnected",
          message: "与计算服务的连接已中断，当前任务状态未知。请重试连接。",
        });
        return null;
      }
      onUpdate({
        ...last,
        message: `连接暂时中断，正在重试（${failures}/3）…`,
      });
      await wait(1000 * failures);
      continue;
    }
    if (!isCurrent()) return null;
    last = job;
    onUpdate(job);
    if (["completed", "cancelled", "failed", "applied"].includes(job.status))
      return job;
    await wait(500);
  }
  return null;
}
