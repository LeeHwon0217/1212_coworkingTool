import express from "express";
import * as commentController from "../controller/comment.mjs";
import { body } from "express-validator";
import { validate } from "../middleware/validator.mjs";
import { isAuth } from "../middleware/auth.mjs";

const router = express.Router();

const validateComment = [
  body("content").trim().isLength({ min: 1 }).withMessage("댓글을 입력하세요"),
  validate,
];

// 댓글 작성
router.post("/:id", isAuth, validateComment, commentController.createComment);

// 댓글 조회 (특정 업무의 댓글)
router.get("/:id", isAuth, commentController.getComments);

// 댓글 수정
router.put("/:commentId", isAuth, validateComment, commentController.updateComment);

// 댓글 삭제
router.delete("/:commentId", isAuth, commentController.deleteComment);

export default router;
