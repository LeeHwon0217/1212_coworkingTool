import * as taskRepository from "../data/task.mjs";
import * as authRepository from "../data/auth.mjs";

// 포스트를 작성하는 함수
export async function createTask(req, res, next) {
  const { title, description, status, priority, assignee, dueDate } = req.body;
  const id = req.user?.id || req.id;
  const creator = await authRepository.findById(id);
  const post = await taskRepository.create(
    {
      title,
      description,
      status,
      priority,
      assignee,
      dueDate,
    },
    creator
  );
  res.status(201).json(post);
}

// 모든 업무를 가져오는 함수 (필터링 지원)
export async function getTasks(req, res, next) {
  try {
    // 쿼리 파라미터에서 필터 받아오기
    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.priority) filters.priority = req.query.priority;
    if (req.query.assignee) filters.assignee = req.query.assignee;
    if (req.query.creator) filters.creator = req.query.creator;
    console.log("filters:", filters);

    const data = await taskRepository.getAll(filters);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// 하나의 업무를 가져오는 함수
export async function getTask(req, res, next) {
  const id = req.params.id;
  const post = await taskRepository.getById(id);
  if (post) {
    res.status(200).json(post);
  } else {
    res.status(404).json({ message: `${id}의 포스트가 없습니다` });
  }
}

// 업무를 수정하는 함수
export async function updateTask(req, res, next) {
  const id = req.params.id;
  const { title, description, status, priority, assignee, dueDate } = req.body;
  const task = await taskRepository.getById(id);
  if (!task) {
    return res.status(404).json({ message: `${id}에 대한 포스트가 없습니다` });
  }
  // admin이거나 작성자인 경우에만 수정 가능
  if (task.creator !== req.username && req.role !== "ADMIN") {
    return res.sendStatus(403);
  }
  const updated = await taskRepository.update(id, {
    title,
    description,
    status,
    priority,
    assignee,
    dueDate,
  });
  res.status(200).json(updated);
}

// 업무를 삭제하는 함수
export async function deleteTask(req, res, next) {
  const id = req.params.id;
  const task = await taskRepository.getById(id);
  if (!task) {
    return res.status(404).json({ message: `${id}에 대한 포스트가 없습니다` });
  }
  // admin이거나 작성자인 경우에만 삭제 가능
  if (task.creator !== req.username && req.role !== "ADMIN") {
    return res.sendStatus(403);
  }
  await taskRepository.remove(id);
  res.sendStatus(204);
}
