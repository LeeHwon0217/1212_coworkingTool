import * as commentRepository from "../data/comment.mjs";
import * as taskRepository from "../data/task.mjs";

export async function createComment(req, res, next) {
  try {
    const taskId = req.params.id;
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: "댓글을 입력하세요" });
    }

    const task = await taskRepository.getById(taskId);
    if (!task) {
      return res.status(404).json({ message: "해당 업무를 찾을 수 없습니다" });
    }

    const writeId = req.user?.username || req.username; // middleware에서 설정됨
    const comment = await commentRepository.create({
      taskId,
      content,
      writeId,
    });
    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
}

export async function getComments(req, res, next) {
  try {
    const taskId = req.params.id;
    const task = await taskRepository.getById(taskId);
    if (!task) {
      return res.status(404).json({ message: "해당 업무를 찾을 수 없습니다" });
    }
    const comments = await commentRepository.getByTaskId(taskId);
    res.status(200).json(comments);
  } catch (error) {
    next(error);
  }
}

export async function deleteComment(req, res, next) {
  try {
    const commentId = req.params.commentId;
    const comment = await commentRepository.getById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "댓글을 찾을 수 없습니다" });
    }
    const requester = req.user?.username || req.username;
    const requesterRole = req.user?.role || req.role;
    if (comment.writeId !== requester && requesterRole !== "ADMIN") {
      return res.sendStatus(403);
    }
    await commentRepository.remove(commentId);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
}

export async function updateComment(req, res, next) {
  try {
    const commentId = req.params.commentId;
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: "댓글을 입력하세요" });
    }
    const comment = await commentRepository.getById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "댓글을 찾을 수 없습니다" });
    }
    const requester = req.user?.username || req.username;
    const requesterRole = req.user?.role || req.role;
    if (comment.writeId !== requester && requesterRole !== "ADMIN") {
      return res.sendStatus(403);
    }
    const updated = await commentRepository.update(commentId, content);
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
}
